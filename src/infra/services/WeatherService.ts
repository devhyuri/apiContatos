import { AppError } from "../../shared/errors/AppError";

type WeatherOk = {
  status: "ok";
  temp_c: number;
  condition: string;
  description: string;
  suggestion: string;
};
type WeatherErr = { status: "error"; message: string };
export type WeatherResult = WeatherOk | WeatherErr;

function classify(kind: string, description: string) {
  const k = (kind || "").toLowerCase();
  const d = (description || "").toLowerCase();
  const isSunny = k === "clear_day" || d.includes("ensolarado") || d.includes("limpo");
  const isRainy = ["rain", "storm", "hail", "snow"].includes(k) || d.includes("chuva") || d.includes("chuvis");
  return { isSunny, isRainy };
}

function suggestionFor(temp: number, kind: string, description: string) {
  const { isSunny, isRainy } = classify(kind, description);
  if (temp <= 18) return "Ofereça um chocolate quente ao seu contato...";
  if (temp >= 30) {
    if (isSunny) return "Convide seu contato para ir à praia com esse calor!";
    if (isRainy) return "Convide seu contato para tomar um sorvete";
  } else {
    if (isSunny) return "Convide seu contato para fazer alguma atividade ao ar livre";
    if (isRainy) return "Convide seu contato para ver um filme";
  }
  return "Aproveite para colocar a conversa em dia 🙂";
}

async function fetchWithTimeout(url: string, ms = 3500): Promise<Response> {
  const ac = new AbortController();
  const id = setTimeout(() => ac.abort(), ms);
  try {
    return await fetch(url, { signal: ac.signal });
  } finally {
    clearTimeout(id);
  }
}

export class WeatherService {
  constructor(private apiKey = process.env.HG_WEATHER_KEY || "") {}

  private async request(city: string): Promise<WeatherResult> {
    if (!this.apiKey) return { status: "error", message: "Clima indisponível (token ausente)." };
    const qs = new URLSearchParams({ key: this.apiKey, city_name: `${city},BR`, format: "json" }).toString();
    const url = `https://api.hgbrasil.com/weather?${qs}`;
    const resp = await fetchWithTimeout(url, 3500);
    if (!resp.ok) throw new AppError("Falha ao consultar clima.", 503, "EXTERNAL_SERVICE_UNAVAILABLE");
    const json = await resp.json();
    const r = json?.results;
    const temp_c = Number(r?.temp);
    const condition = String(r?.condition || "");
    const description = String(r?.description || "");
    if (!Number.isFinite(temp_c)) throw new AppError("Resposta de clima inválida.", 502, "EXTERNAL_DATA_INVALID");
    return { status: "ok", temp_c, condition, description, suggestion: suggestionFor(temp_c, condition, description) };
  }

  async byCity(city: string): Promise<WeatherResult> {
    if (!city?.trim()) return { status: "error", message: "Cidade não informada." };

    // retries simples com backoff
    const attempts = [0, 300, 800];
    for (let i = 0; i < attempts.length; i++) {
      try {
        if (attempts[i]) await new Promise(r => setTimeout(r, attempts[i]));
        return await this.request(city);
      } catch {
        // tenta de novo
      }
    }
    return { status: "error", message: "Não foi possível obter o clima agora." };
  }
}
