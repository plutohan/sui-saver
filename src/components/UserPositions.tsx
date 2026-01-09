import { useCurrentAccount } from "@mysten/dapp-kit"
import { useUserPositions, usePools, PoolData } from "../hooks/useNavi"

interface UserPositionsProps {
	onSelectPool?: (pool: PoolData) => void
}

export function UserPositions({ onSelectPool }: UserPositionsProps) {
	const account = useCurrentAccount()
	const { data: positions, isLoading } = useUserPositions()
	const { data: pools } = usePools()

	if (!account) {
		return null
	}

	if (isLoading) {
		return (
			<div className="card">
				<h2 className="text-lg font-bold text-white mb-6">
					Your Positions
				</h2>
				<div className="animate-pulse space-y-4">
					{[...Array(2)].map((_, i) => (
						<div
							key={i}
							className="h-16 bg-gray-800/50 rounded-xl border border-gray-800"
						/>
					))}
				</div>
			</div>
		)
	}

	// Active Positions
	// Filter to only show positions with non-zero supply or borrow.
	// We use the `isLoading` check above to prevent flashing empty state / errors.
	const activePositions =
		positions?.filter((p) => p.suppliedRaw > 0n || p.borrowedRaw > 0n) ?? []

	if (!positions || positions.length === 0) {
		return (
			<div className="card">
				<h2 className="text-lg font-bold text-white mb-4">
					Your Positions
				</h2>
				<p className="text-gray-500 text-center py-8">
					No active positions found.
				</p>
			</div>
		)
	}

	if (activePositions.length === 0) {
		return (
			<div className="card">
				<h2 className="text-lg font-bold text-white mb-4">
					Your Positions
				</h2>
				<p className="text-gray-500 text-center py-8">
					No active positions to display.
				</p>
			</div>
		)
	}

	const handleRowClick = (coinType: string) => {
		if (!onSelectPool || !pools) return
		const pool = pools.find((p) => p.coinType === coinType)
		if (pool) {
			onSelectPool(pool)
		}
	}

	return (
		<div className="card">
			<h2 className="text-lg font-bold text-white mb-6">
				Your Positions
			</h2>
			<div className="overflow-x-auto custom-scrollbar">
				<table className="w-full">
					<thead>
						<tr className="text-left text-[10px] text-gray-500 uppercase tracking-widest border-b border-gray-800">
							<th className="pb-4 font-bold">Asset</th>
							<th className="pb-4 font-bold text-right">
								Supplied
							</th>
							<th className="pb-4 font-bold text-right">
								Borrowed
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-800/50">
						{activePositions.map((position, index) => (
							<tr
								key={position.coinType || `position-${index}`}
								className={`group transition-all duration-200 ${
									onSelectPool
										? "cursor-pointer hover:bg-gray-800/40"
										: ""
								}`}
								onClick={() =>
									handleRowClick(position.coinType)
								}
							>
								<td className="py-4">
									<div className="flex items-center gap-3">
										<div className="w-10 h-10 bg-gray-800 border border-gray-700 rounded-xl flex items-center justify-center text-xs font-bold text-blue-400 group-hover:border-blue-500/50 transition-colors">
											{position.symbol.slice(0, 2)}
										</div>
										<span className="font-bold text-white">
											{position.symbol}
										</span>
									</div>
								</td>
								<td className="py-4 text-right">
									{position.suppliedRaw > 0n ? (
										<span className="text-green-400 font-bold">
											{position.supplied}
										</span>
									) : (
										<span className="text-gray-600">-</span>
									)}
								</td>
								<td className="py-4 text-right">
									{position.borrowedRaw > 0n ? (
										<span className="text-orange-400 font-medium">
											{position.borrowed}
										</span>
									) : (
										<span className="text-gray-600">-</span>
									)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	)
}
