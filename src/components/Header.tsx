import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit"
import { useIsFetching } from "@tanstack/react-query"
import { useHealthFactor, useRefreshData } from "../hooks/useNavi"

export function Header() {
	const account = useCurrentAccount()
	const { data: healthFactor } = useHealthFactor()
	const { refresh, isRefreshing: isHardRefreshing } = useRefreshData()

	// Check if any query starting with "navi" is currently fetching
	const isQueryFetching = useIsFetching({ queryKey: ["navi"] }) > 0
	const isRefreshing = isHardRefreshing || isQueryFetching

	const getHealthStatus = (hf: number | undefined) => {
		if (!hf || hf === Infinity || hf > 10)
			return { label: "Safe", color: "text-green-600" }
		if (hf >= 1.5) return { label: "Healthy", color: "text-green-500" }
		if (hf >= 1.1) return { label: "Warning", color: "text-yellow-500" }
		return { label: "Danger", color: "text-red-500" }
	}

	const status = getHealthStatus(healthFactor)

	return (
		<header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50 backdrop-blur-md bg-opacity-80">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="flex justify-between items-center h-16">
					<div className="flex items-center gap-3">
						<h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
							SUI Saver
						</h1>
						<span className="text-sm text-gray-500 hidden sm:inline">
							DeFi Assistant
						</span>
					</div>

					<div className="flex items-center gap-6">
						{account && (
							<button
								onClick={refresh}
								className={`p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded-lg transition-all ${
									isRefreshing
										? "animate-spin text-blue-400"
										: ""
								}`}
								title="Refresh Data"
								disabled={isRefreshing}
							>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									fill="none"
									viewBox="0 0 24 24"
									strokeWidth={1.5}
									stroke="currentColor"
									className="w-5 h-5"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
									/>
								</svg>
							</button>
						)}

						{account && healthFactor !== undefined && (
							<div className="flex items-center gap-2 text-sm bg-gray-800/50 p-1.5 px-3 rounded-xl border border-gray-700">
								<span className="text-gray-400">Health:</span>
								<span
									className={`font-semibold ${status.color}`}
								>
									{healthFactor === Infinity
										? "N/A"
										: healthFactor.toFixed(2)}
								</span>
								<span
									className={`px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-bold ${
										status.label === "Safe"
											? "bg-green-500/10 text-green-500"
											: status.label === "Healthy"
											? "bg-green-500/10 text-green-400"
											: status.label === "Warning"
											? "bg-yellow-500/10 text-yellow-500"
											: "bg-red-500/10 text-red-500"
									}`}
								>
									{status.label}
								</span>
							</div>
						)}
						<ConnectButton />
					</div>
				</div>
			</div>
		</header>
	)
}
