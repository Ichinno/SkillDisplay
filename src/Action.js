import React from "react"
import "./css/Action.css"

const gcdOverrides = new Set([
	15997, //standard step
	15998, //technical step
	15999,
	16000,
	16001,
	16002, //step actions
	16003, //standard finish
	16004, //technical finish
	16191, //single standard finish
	16192, //double standard finish (WHY IS IT LIKE THIS)
	16193, //single technical finish
	16194, //double technical finish
	16195, //triple technical finish
	16196, //quadruple technical finish
	7418, //flamethrower
	16484, //kaeshi higanbana
	16485, //kaeshi goken
	16486, //kaeshi setsugekka
	2259, //ten
	18805, 
	2261, //chi
	18806,
	2263, //jin
	18807,
	2265, //fuma shurikan
	18873,
	18874,
	18875,
	2267, //raiton
	18877,
	2266, //katon
	18876,
	2268, //hyoton
	18878,
	16492, //hyosho ranryu
	16471, //goka meykakku
	16491, //goka meykakku (16471 is the PvP version, 16491 is the PvE version)
	2270, //doton
	18880,
	2269, //huton
	18879,
	2271, //suiton
	18881,
	2272, //rabbit medium
])

const ogcdOverrides = new Set([
	3559, //bard WM
	116, //bard AP
	114 //bard MB
])

const actionMap = new Map()

export default function Action({ actionId, additionalClasses }) {
	const [apiData, setApiData] = React.useState()

	React.useEffect(() => {
		const mapData = actionMap.get(actionId)
		if (mapData != null) {
			setApiData(mapData)
			return
		}

		let current = true
		void (async () => {
			try {
				const response = await fetch(`https://v2.xivapi.com/api/sheet/Action/${actionId}?fields=Icon,Name,ActionCategory`, {
					mode: "cors"
				})
				if (!response.ok) throw new Error(`XIVAPI request failed with status ${response.status}`)

				const data = await response.json()
				if (!data.fields?.Icon?.path) throw new Error("XIVAPI response has no action icon")

				if (current) {
					actionMap.set(actionId, data.fields)
					setApiData(data.fields)
				}
			} catch (error) {
				if (current) console.error(`Failed to load action ${actionId}`, error)
			}
		})()

		return () => {
			current = false
		}
	}, [actionId])

	if (apiData === undefined || !apiData.Icon) {
		return null
	}

	return (
		<img
			className={
				gcdOverrides.has(actionId) ||
				(!ogcdOverrides.has(actionId) && apiData.ActionCategory?.value !== 4)
					? `gcd ${additionalClasses}`
					: `ogcd ${additionalClasses}`
			}
			src={`https://v2.xivapi.com/api/asset?path=${apiData.Icon.path}&format=png`}
			alt={apiData.Name || ""}
		/>
	)
}
