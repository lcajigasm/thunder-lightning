// Thunder Lightning — Apple Intelligence native messaging host.
//
// Speaks the WebExtension native messaging protocol on stdin/stdout:
// each message is a 32-bit little-endian length followed by UTF-8 JSON.
//
// Requests:
//   {"action":"status"}
//   {"action":"generate","model":"onDevice"|"privateCloud","instructions":"…","prompt":"…","temperature":0.4,"maxTokens":2000}
// Responses:
//   {"ok":true,"text":"…"} | {"ok":true,"onDevice":"available",…} | {"ok":false,"error":"…"}

import Foundation
import FoundationModels

func readMessage() -> [String: Any]? {
    let stdin = FileHandle.standardInput
    let lenData = stdin.readData(ofLength: 4)
    guard lenData.count == 4 else { return nil }
    let length = lenData.withUnsafeBytes { $0.load(as: UInt32.self).littleEndian }
    guard length > 0, length < 64 * 1024 * 1024 else { return nil }
    var data = Data()
    while data.count < Int(length) {
        let chunk = stdin.readData(ofLength: Int(length) - data.count)
        if chunk.isEmpty { return nil }
        data.append(chunk)
    }
    return (try? JSONSerialization.jsonObject(with: data)) as? [String: Any]
}

func writeMessage(_ obj: [String: Any]) {
    guard let data = try? JSONSerialization.data(withJSONObject: obj) else { return }
    var len = UInt32(data.count).littleEndian
    let header = Data(bytes: &len, count: 4)
    FileHandle.standardOutput.write(header)
    FileHandle.standardOutput.write(data)
}

func describe(_ availability: SystemLanguageModel.Availability) -> String {
    switch availability {
    case .available: return "available"
    case .unavailable(.deviceNotEligible): return "Este Mac no es compatible con Apple Intelligence."
    case .unavailable(.appleIntelligenceNotEnabled): return "Apple Intelligence no está activado (Ajustes del Sistema › Apple Intelligence y Siri)."
    case .unavailable(.modelNotReady): return "El modelo de Apple Intelligence todavía se está descargando o preparando."
    case .unavailable(let other): return "No disponible: \(other)"
    }
}

func status() -> [String: Any] {
    var out: [String: Any] = ["ok": true]
    out["onDevice"] = describe(SystemLanguageModel.default.availability)
    if #available(macOS 27.0, *) {
        out["privateCloud"] = PrivateCloudComputeLanguageModel().isAvailable ? "available" : "No disponible"
    } else {
        out["privateCloud"] = "Requiere macOS 27"
    }
    if (out["onDevice"] as? String) != "available" { out["ok"] = false; out["error"] = out["onDevice"] }
    return out
}

func generate(_ req: [String: Any]) async -> [String: Any] {
    let instructions = req["instructions"] as? String
    let prompt = (req["prompt"] as? String) ?? ""
    let temperature = req["temperature"] as? Double
    let maxTokens = req["maxTokens"] as? Int
    let options = GenerationOptions(temperature: temperature, maximumResponseTokens: maxTokens)
    let wantsCloud = (req["model"] as? String) == "privateCloud"
    do {
        let session: LanguageModelSession
        if wantsCloud {
            guard #available(macOS 27.0, *) else { return ["ok": false, "error": "Private Cloud Compute requiere macOS 27."] }
            let model = PrivateCloudComputeLanguageModel()
            guard model.isAvailable else { return ["ok": false, "error": "Private Cloud Compute no está disponible para este usuario o app."] }
            session = LanguageModelSession(model: model, instructions: instructions)
        } else {
            let availability = SystemLanguageModel.default.availability
            guard case .available = availability else { return ["ok": false, "error": describe(availability)] }
            session = LanguageModelSession(instructions: instructions)
        }
        let response = try await session.respond(to: prompt, options: options)
        return ["ok": true, "text": response.content]
    } catch {
        if wantsCloud {
            return ["ok": false, "error": "Private Cloud Compute rechazó la petición. Apple solo la permite a apps firmadas con su entitlement; usa el modelo «En el dispositivo». (\(error.localizedDescription))"]
        }
        return ["ok": false, "error": error.localizedDescription]
    }
}

@main
struct ThunderLightningAppleHost {
    // Native hosts may receive several messages over one connection (connectNative) or one (sendNativeMessage).
    static func main() async {
        while let req = readMessage() {
            let action = req["action"] as? String ?? ""
            let result: [String: Any]
            switch action {
            case "status": result = status()
            case "generate": result = await generate(req)
            default: result = ["ok": false, "error": "Acción desconocida: \(action)"]
            }
            writeMessage(result)
        }
    }
}
