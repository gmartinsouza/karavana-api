export function arredondar(valor: number, casas = 2) {
    const fator = 10 ** casas
    return Math.round((valor + Number.EPSILON) * fator) / fator
}

export function calcularValorTotal(litros: number, precoLitro: number) {
    return arredondar(litros * precoLitro, 2)
}

export const KM_AVISO_REVISAO = 1000

export type StatusRevisao = 'EM_DIA' | 'PROXIMA' | 'ATRASADA'

export function calcularStatusRevisao(revisao: { intervaloKm: number; ultimaKm: number }, kmAtual: number) {
    const proximaKm = revisao.ultimaKm + revisao.intervaloKm
    const faltamKm = proximaKm - kmAtual

    let status: StatusRevisao = 'EM_DIA'
    if (faltamKm < 0) {
        status = 'ATRASADA'
    } else if (faltamKm <= KM_AVISO_REVISAO) {
        status = 'PROXIMA'
    }

    return { proximaKm, faltamKm, status }
}
