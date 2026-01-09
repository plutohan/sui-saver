import { useState, useMemo } from "react"
import { useCurrentAccount } from "@mysten/dapp-kit"
import {
	PoolData,
	useCoinBalance,
	useMaxLeverage,
	useUserPositions,
	useFlashloanLeverage,
	useFlashloanWithdraw,
	usePools,
} from "../hooks/useNavi"
import { getTokenByCoinType } from "../config"

interface LeveragedDepositPanelProps {
	selectedPool: PoolData | null
}

export function LeveragedDepositPanel({
	selectedPool,
}: LeveragedDepositPanelProps) {
	const account = useCurrentAccount()
	const [activeTab, setActiveTab] = useState<"deposit" | "withdraw">(
		"deposit"
	)
	const [amount1, setAmount1] = useState("") // Deposit Amount OR Withdraw Amount
	const [amount2, setAmount2] = useState("") // Leverage Amount OR Deleverage Amount
	const [txHash, setTxHash] = useState<string | null>(null)
	const [error, setError] = useState<string | null>(null)

	const tokenConfig = selectedPool
		? getTokenByCoinType(selectedPool.coinType)
		: null
	const coinType = selectedPool?.coinType ?? ""
	const decimals = selectedPool?.decimals ?? tokenConfig?.decimals ?? 9

	const { data: balance } = useCoinBalance(coinType, decimals)
	// We can reuse maxLeverage info to get LTV/Liquidation Threshold
	const { data: leverageInfo } = useMaxLeverage(coinType)
	const { data: pools } = usePools()
	const { data: positions } = useUserPositions()
	const flashloanDeposit = useFlashloanLeverage()
	const flashloanWithdraw = useFlashloanWithdraw()

	// Calculate position details
	const positionDetails = useMemo(() => {
		const val1 = parseFloat(amount1) || 0 // Principal/Collateral
		const val2 = parseFloat(amount2) || 0 // Leverage/Deleverage

		// Flashloan fee for Navi is usually 0.06%
		const FLASHLOAN_FEE_RATE = 0.0006

		// Helper to find pool data
		const getPool = (ct: string) => pools?.find((p) => p.coinType === ct)

		// 1. Calculate Current Global Values
		let currentTotalCollateralUsd = 0
		let currentTotalBorrowUsd = 0

		positions?.forEach((pos) => {
			const pool = getPool(pos.coinType)
			if (!pool) return

			const supplyAmount =
				Number(pos.suppliedRaw) / Math.pow(10, pool.decimals)
			const borrowAmount =
				Number(pos.borrowedRaw) / Math.pow(10, pool.decimals)

			currentTotalCollateralUsd +=
				supplyAmount * pool.price * pool.liquidationThreshold
			currentTotalBorrowUsd += borrowAmount * pool.price
		})

		// 2. Calculate New Global Values after transaction
		let newTotalCollateralUsd = currentTotalCollateralUsd
		let newTotalBorrowUsd = currentTotalBorrowUsd

		const selectedPoolData = getPool(coinType)
		if (selectedPoolData) {
			if (activeTab === "deposit") {
				// Flashloan Fee is taken from Principal
				const feeAmount = val2 * FLASHLOAN_FEE_RATE
				const effectiveDeposit = val1 - feeAmount

				// Supply increases by (Effective Deposit + Leverage)
				// Borrow increases by Leverage
				const supplyChange =
					(effectiveDeposit + val2) * selectedPoolData.price
				const borrowChange = val2 * selectedPoolData.price

				newTotalCollateralUsd +=
					supplyChange * selectedPoolData.liquidationThreshold
				newTotalBorrowUsd += borrowChange
			} else {
				// Withdraw: Supply decreases by Val1, Borrow decreases by Val2
				const supplyChange = val1 * selectedPoolData.price
				const borrowChange = val2 * selectedPoolData.price

				newTotalCollateralUsd -=
					supplyChange * selectedPoolData.liquidationThreshold
				newTotalBorrowUsd -= borrowChange
			}
		}

		// 3. New Health Factor
		const newHealthFactor =
			newTotalBorrowUsd > 0
				? newTotalCollateralUsd / newTotalBorrowUsd
				: Infinity

		// 4. Local view for UI details (Supply/Borrow of THIS asset)
		const currentPosition = positions?.find((p) => p.coinType === coinType)
		const assetSupplied = parseFloat(currentPosition?.supplied ?? "0")
		const assetBorrowed = parseFloat(currentPosition?.borrowed ?? "0")

		let localNewSupply = assetSupplied
		let localNewBorrow = assetBorrowed

		if (activeTab === "deposit") {
			localNewSupply += val1 + val2
			localNewBorrow += val2
		} else {
			localNewSupply = Math.max(0, localNewSupply - val1)
			localNewBorrow = Math.max(0, localNewBorrow - val2)
		}

		// 5. Max Calculations
		let max1 = 0
		let max2 = 0

		const liquidationThreshold =
			selectedPoolData?.liquidationThreshold ?? 0.8

		if (activeTab === "deposit") {
			const walletBalance = balance ? parseFloat(balance.balance) : 0
			const isSui =
				selectedPool &&
				(selectedPool.coinType.includes("::sui::SUI") ||
					(selectedPool as any).symbol === "SUI")

			if (isSui) {
				max1 = Math.max(0, walletBalance - 0.06)
			} else {
				max1 = walletBalance
			}

			// Global Max Leverage Calculation (Refined with safety buffer):
			// We want (LiquidationValue / BorrowValue) >= 1.05 for safety
			// Let Buffer = 1.05
			// (CurrentCollateralUSD + (Deposit + Leverage)*Price*Threshold) >= Buffer * (CurrentBorrowUSD + Leverage*Price)
			// Leverage*Price*(Buffer - Threshold) <= (CurrentCollateralUSD + Deposit*Price*Threshold - Buffer*CurrentBorrowUSD)

			const SAFETY_BUFFER_HF = 1.05
			const depositPriceValue = val1 * (selectedPoolData?.price || 1)
			const denom =
				(selectedPoolData?.price || 1) *
				(SAFETY_BUFFER_HF - liquidationThreshold)
			const globalMax2 =
				denom > 0
					? (currentTotalCollateralUsd +
							depositPriceValue * liquidationThreshold -
							SAFETY_BUFFER_HF * currentTotalBorrowUsd) /
					  denom
					: 0

			// Apply an overall 95% buffer to the resulting amount for extra safety
			max2 = Math.max(0, globalMax2 * 0.95)
		} else {
			// For "MAX" withdraw/repay:
			// - Repay MAX should add a small buffer (0.5%) to cover interest accrual
			// - Withdraw MAX should be slightly less to ensure flashloan can be repaid
			const INTEREST_BUFFER = 1.005 // 0.5% buffer for interest accrual
			const WITHDRAW_SAFETY = 0.999 // 0.1% safety margin

			max2 = assetBorrowed * INTEREST_BUFFER // Repay slightly more to cover interest
			max1 = assetSupplied * WITHDRAW_SAFETY // Withdraw slightly less for safety
		}

		return {
			newTotalSupply: localNewSupply,
			newTotalBorrow: localNewBorrow,
			newHealthFactor,
			max1,
			max2,
			liquidationThreshold,
			currentSupplied: assetSupplied,
			currentBorrowed: assetBorrowed,
		}
	}, [
		activeTab,
		amount1,
		amount2,
		positions,
		pools,
		coinType,
		leverageInfo,
		balance,
		selectedPool,
	])

	const handleExecute = async () => {
		if (!selectedPool || !amount1 || !amount2) return

		setError(null)
		setTxHash(null)

		try {
			let digest = ""
			if (activeTab === "deposit") {
				digest = await flashloanDeposit.mutateAsync({
					coinType,
					decimals,
					depositAmount: amount1,
					leverageAmount: amount2,
					symbol: tokenConfig?.symbol,
				})
			} else {
				digest = await flashloanWithdraw.mutateAsync({
					coinType,
					decimals,
					withdrawAmount: amount1,
					repayAmount: amount2,
					symbol: tokenConfig?.symbol,
				})
			}
			setTxHash(digest)
		} catch (err) {
			console.error(err)
			setError(err instanceof Error ? err.message : "Transaction failed")
		}
	}

	const isPending = flashloanDeposit.isPending || flashloanWithdraw.isPending

	if (!account) {
		return (
			<div className="card">
				<div className="text-center py-8">
					<p className="text-gray-500 mb-4">
						Connect your wallet to start
					</p>
				</div>
			</div>
		)
	}

	if (!selectedPool)
		return (
			<div className="p-4 text-gray-500 font-medium">
				Please select a pool to start leveraging
			</div>
		)

	return (
		<div className="card space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<h2 className="text-xl font-bold text-white flex items-center gap-2">
					<span className="text-blue-400">⚡</span>
					{activeTab === "deposit"
						? "Leveraged Deposit"
						: "Leveraged Withdraw"}
				</h2>
				<div className="flex bg-gray-950 rounded-xl p-1 border border-gray-800">
					<button
						onClick={() => {
							setActiveTab("deposit")
							setAmount1("")
							setAmount2("")
							setError(null)
							setTxHash(null)
						}}
						className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
							activeTab === "deposit"
								? "bg-blue-600 text-white shadow-lg shadow-blue-900/40"
								: "text-gray-500 hover:text-gray-300"
						}`}
					>
						Deposit
					</button>
					<button
						onClick={() => {
							setActiveTab("withdraw")
							setAmount1("")
							setAmount2("")
							setError(null)
							setTxHash(null)
						}}
						className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
							activeTab === "withdraw"
								? "bg-purple-600 text-white shadow-lg shadow-purple-900/40"
								: "text-gray-500 hover:text-gray-300"
						}`}
					>
						Withdraw
					</button>
				</div>
			</div>

			{/* Current Position */}
			<div className="grid grid-cols-2 gap-4 bg-gray-950/40 p-4 rounded-xl border border-gray-800/50">
				<div>
					<div className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">
						Your Supply
					</div>
					<div className="text-white font-bold text-lg">
						{positionDetails.currentSupplied.toFixed(4)}{" "}
						<span className="text-gray-500 font-medium text-sm">
							{tokenConfig?.symbol}
						</span>
					</div>
				</div>
				<div>
					<div className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">
						Your Debt
					</div>
					<div className="text-white font-bold text-lg">
						{positionDetails.currentBorrowed.toFixed(4)}{" "}
						<span className="text-gray-500 font-medium text-sm">
							{tokenConfig?.symbol}
						</span>
					</div>
				</div>
			</div>

			{/* Form */}
			<div className="space-y-4">
				{/* Input 1: Principal Deposit OR Withdraw Amount */}
				<div>
					<label className="block text-[10px] uppercase tracking-widest font-bold text-gray-500 mb-2 ml-1">
						{activeTab === "deposit"
							? "Deposit Amount (Principal)"
							: "Withdraw Amount (Collateral)"}
					</label>
					<div className="relative">
						<input
							type="number"
							value={amount1}
							onChange={(e) => setAmount1(e.target.value)}
							className="input py-3 pl-4 pr-24 font-medium"
							placeholder="0.00"
							disabled={isPending}
						/>
						<button
							onClick={() =>
								setAmount1(positionDetails.max1.toString())
							}
							className="absolute right-2 top-2 text-[10px] font-bold bg-gray-900 hover:bg-gray-700 text-blue-400 px-2 py-1.5 rounded-lg border border-gray-700 transition-colors"
							disabled={isPending}
						>
							MAX
						</button>
					</div>
				</div>

				{/* Input 2: Leverage Borrow OR Deleverage Repay */}
				<div>
					<label className="block text-[10px] uppercase tracking-widest font-bold text-gray-500 mb-2 ml-1">
						{activeTab === "deposit"
							? "Leverage Amount (Adds to Supply)"
							: "Deleverage Amount (Repay Debt)"}
					</label>
					<div className="relative">
						<input
							type="number"
							value={amount2}
							onChange={(e) => setAmount2(e.target.value)}
							className="input py-3 pl-4 pr-24 font-medium"
							placeholder="0.00"
							disabled={isPending}
						/>
						<button
							onClick={() =>
								setAmount2(positionDetails.max2.toString())
							}
							className="absolute right-2 top-2 text-[10px] font-bold bg-gray-900 hover:bg-gray-700 text-purple-400 px-2 py-1.5 rounded-lg border border-gray-700 transition-colors"
							disabled={isPending}
						>
							MAX
						</button>
					</div>
				</div>
			</div>

			{/* Health Factor Simulation */}
			<div className="bg-blue-500/5 p-4 rounded-xl border border-blue-500/10 space-y-3">
				<div className="flex justify-between text-sm">
					<span className="text-gray-500 font-medium">
						Projected Supply
					</span>
					<span className="text-white font-bold">
						{positionDetails.newTotalSupply.toFixed(4)}{" "}
						<span className="text-gray-500 text-xs font-medium">
							{tokenConfig?.symbol}
						</span>
					</span>
				</div>
				<div className="flex justify-between text-sm">
					<span className="text-gray-500 font-medium">
						Projected Borrow
					</span>
					<span className="text-white font-bold">
						{positionDetails.newTotalBorrow.toFixed(4)}{" "}
						<span className="text-gray-500 text-xs font-medium">
							{tokenConfig?.symbol}
						</span>
					</span>
				</div>
				<div className="flex justify-between items-center border-t border-gray-800 pt-3">
					<span className="text-gray-400 font-bold text-xs uppercase tracking-widest">
						Health Factor
					</span>
					<span
						className={`font-black text-xl ${
							positionDetails.newHealthFactor < 1.1
								? "text-red-500"
								: positionDetails.newHealthFactor < 1.5
								? "text-yellow-500"
								: "text-green-400"
						}`}
					>
						{positionDetails.newHealthFactor === Infinity
							? "∞"
							: positionDetails.newHealthFactor.toFixed(2)}
					</span>
				</div>
				{positionDetails.newHealthFactor < 1.05 &&
					positionDetails.newHealthFactor !== Infinity && (
						<div className="text-xs text-red-400 font-bold mt-1 bg-red-500/10 p-2 rounded-lg text-center border border-red-500/20">
							⚠️ Health Factor critical: Liquidation risk
						</div>
					)}
			</div>

			{/* Error Message */}
			{error && (
				<div className="p-3 bg-red-900/50 border border-red-700 text-red-200 rounded-lg text-sm break-words">
					{error}
				</div>
			)}

			{/* Success Message */}
			{txHash && (
				<div className="p-3 bg-green-900/50 border border-green-700 text-green-200 rounded-lg text-sm break-words">
					Transaction Successful! Hash: {txHash}
				</div>
			)}

			{/* Action Button */}
			<button
				onClick={handleExecute}
				disabled={
					!account ||
					!amount1 ||
					!amount2 ||
					isPending ||
					parseFloat(amount1) <= 0 ||
					parseFloat(amount2) <= 0 ||
					(positionDetails.newHealthFactor < 1.05 &&
						positionDetails.newHealthFactor !== Infinity)
				}
				className={`w-full py-3 rounded-lg font-bold text-lg transition-all ${
					activeTab === "deposit"
						? "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400"
						: "bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400"
				} text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl`}
			>
				{isPending
					? "Processing..."
					: activeTab === "deposit"
					? "Execute Leveraged Deposit"
					: "Execute Leveraged Withdraw"}
			</button>
		</div>
	)
}
