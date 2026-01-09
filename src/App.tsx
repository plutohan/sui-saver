import { useState } from "react"
import { useCurrentAccount } from "@mysten/dapp-kit"
import {
	Header,
	PoolList,
	UserPositions,
	LeveragedDepositPanel,
} from "./components"
import { PoolData } from "./hooks/useNavi"

function App() {
	const account = useCurrentAccount()
	const [selectedPool, setSelectedPool] = useState<PoolData | null>(null)

	return (
		<div className="min-h-screen">
			<Header />

			<main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
				{!account ? (
					<div className="text-center py-20">
						<h2 className="text-2xl font-bold text-gray-900 mb-4">
							Welcome to SUI Saver
						</h2>
						<p className="text-gray-600 mb-8 max-w-md mx-auto">
							Connect your Sui Wallet to start depositing and
							borrowing on Navi Protocol.
						</p>
						<div className="flex justify-center">
							<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
								<p className="text-gray-500 mb-4">
									Click the button above to connect
								</p>
								<div className="flex items-center justify-center gap-4 text-sm text-gray-400">
									<span>Supported:</span>
									<span className="px-2 py-1 bg-gray-100 rounded">
										Sui Wallet
									</span>
									<span className="px-2 py-1 bg-gray-100 rounded">
										Suiet
									</span>
									<span className="px-2 py-1 bg-gray-100 rounded">
										Ethos
									</span>
								</div>
							</div>
						</div>
					</div>
				) : (
					<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
						<div className="lg:col-span-2 space-y-6">
							<PoolList
								onSelectPool={setSelectedPool}
								selectedPool={selectedPool}
							/>
							<UserPositions onSelectPool={setSelectedPool} />
						</div>
						<div className="lg:col-span-1 space-y-6">
							<div className="sticky top-8 space-y-6">
								<LeveragedDepositPanel
									selectedPool={selectedPool}
								/>
							</div>
						</div>
					</div>
				)}
			</main>
		</div>
	)
}

export default App
