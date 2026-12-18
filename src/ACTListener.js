const getHost = () => /[?&]HOST_PORT=(wss?:\/\/[^&/]+)/.exec(window.location.search)

export default function listenToACT(callback) {
	if (!getHost()) return listenOverlayPlugin(callback)
	return listenActWebSocket(callback)
}

function listenActWebSocket(callback) {
	const wsUri = `${getHost()[1]}/BeforeLogLineRead` || undefined
	const ws = new WebSocket(wsUri)
	ws.onerror = () => ws.close()
	ws.onclose = () =>
		setTimeout(() => {
			listenActWebSocket(callback)
		}, 1000)
	ws.onmessage = function(e, m) {
		if (e.data === ".") return ws.send(".")

		const obj = JSON.parse(e.data)
		if (obj.msgtype === "SendCharName") {
			return callback(obj.msg)
		} else if (obj.msgtype === "Chat") {
			return callback(...obj.msg.split("|"))
		}
	}

	return () => {
		ws.close()
	}
}

function listenOverlayPlugin(callback) {
	let closed = false
	const listener = e => {
		if (e.type === "LogLine") {
			callback(...e.line)
		} else if (e.type === "ChangePrimaryPlayer") {
			callback({ charID: e.charID, charName: e.charName })
		}
	}

	const subscribe = () => {
		if (closed) return
		if (!window.OverlayPluginApi?.ready) {
			setTimeout(subscribe, 100)
			return
		}

		window.__OverlayCallback = listener
		window.OverlayPluginApi.callHandler(JSON.stringify({
			call: "subscribe",
			events: ["LogLine", "ChangePrimaryPlayer"]
		}), () => {})
	}

	subscribe()

	return () => {
		closed = true
	}
}
