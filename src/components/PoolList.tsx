import { usePools, PoolData } from "../hooks/useNavi"
import { formatPercent } from "../config"

interface PoolListProps {
	onSelectPool: (pool: PoolData) => void
	selectedPool: PoolData | null
}

export function PoolList({ onSelectPool, selectedPool }: PoolListProps) {
	const { data: pools, isLoading, error } = usePools()

	if (isLoading) {
		return (
			<div className="card">
				<h2 className="text-lg font-bold text-white mb-6">
					Lending Pools
				</h2>
				<div className="animate-pulse space-y-4">
					{[...Array(4)].map((_, i) => (
						<div
							key={i}
							className="h-20 bg-gray-800/50 rounded-xl border border-gray-800"
						/>
					))}
				</div>
			</div>
		)
	}

	if (error) {
		return (
			<div className="card">
				<h2 className="text-lg font-bold text-red-400 mb-4">Error</h2>
				<p className="text-gray-400">
					Failed to load pools: {error.message}
				</p>
			</div>
		)
	}

	// Show all pools, prioritizing known tokens
	const knownSymbols = ["SUI", "USDC", "USDT", "WETH", "CETUS", "NAVX"]
	const sortedPools = [...(pools ?? [])].sort((a, b) => {
		const aKnown = knownSymbols.indexOf(a.symbol)
		const bKnown = knownSymbols.indexOf(b.symbol)
		if (aKnown !== -1 && bKnown !== -1) return aKnown - bKnown
		if (aKnown !== -1) return -1
		if (bKnown !== -1) return 1
		return a.symbol.localeCompare(b.symbol)
	})

	if (sortedPools.length === 0) {
		return (
			<div className="card">
				<h2 className="text-lg font-bold text-white mb-4">
					Lending Pools
				</h2>
				<p className="text-gray-500 text-center py-8">
					No pools available.
				</p>
			</div>
		)
	}

	return (
		<div className="card">
			<div className="flex justify-between items-center mb-6">
				<h2 className="text-lg font-bold text-white">Lending Pools</h2>
				<span className="text-xs px-2 py-1 bg-gray-800 text-gray-400 rounded-md border border-gray-700">
					{sortedPools.length} Assets
				</span>
			</div>

			<div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
				{sortedPools.map((pool) => (
					<button
						key={pool.coinType}
						onClick={() => onSelectPool(pool)}
						className={`w-full p-4 rounded-xl border transition-all duration-300 transform active:scale-[0.98] ${
							selectedPool?.coinType === pool.coinType
								? "border-blue-500 bg-blue-500/5 ring-1 ring-blue-500/50"
								: "border-gray-800 bg-gray-900/40 hover:border-gray-600 hover:bg-gray-800/60"
						}`}
					>
						<div className="flex justify-between items-center">
							<div className="flex items-center gap-4">
								<div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl flex items-center justify-center font-bold text-blue-400 shadow-lg">
									{pool.symbol.slice(0, 2)}
								</div>
								<div>
									<p className="font-bold text-white text-lg">
										{pool.symbol}
									</p>
									<p className="text-xs text-gray-500 font-medium">
										Liquidity:{" "}
										<span className="text-gray-400">
											{pool.availableLiquidity}
										</span>
									</p>
								</div>
							</div>
							<div className="flex flex-col items-end gap-1">
								<div className="flex gap-2 items-center">
									<span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">
										APY
									</span>
									<span className="text-green-400 font-bold text-lg">
										{formatPercent(pool.supplyApy)}
									</span>
								</div>
								<div className="flex gap-2 items-center">
									<span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">
										Borrow
									</span>
									<span className="text-orange-400 font-medium text-sm">
										{formatPercent(pool.borrowApy)}
									</span>
								</div>
							</div>
						</div>
					</button>
				))}
			</div>
		</div>
	)
}
