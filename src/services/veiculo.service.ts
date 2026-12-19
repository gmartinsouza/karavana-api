import { AppError } from "../errors/AppError";
import {prisma} from '../lib/prisma'

import type { EditarVeiculoInput, CriarVeiculoInput } from "../schemas/veiculo.schema";

export async function procurarVeiculoOuFalhar(usuarioId: string, id: string ) {
    const veiculo = await prisma.veiculo.findFirst({where: {id, usuarioId }})
    if(!veiculo){
        throw new AppError("veiculo não encontrado", 404)
    }

    return veiculo
}

export async function procurarPlacaLivre(usuarioId: string, placa: string, ignorarId?: string){
    const existente = await prisma.veiculo.findUnique({where: {usuarioId_placa: {usuarioId,placa}}})

    if(existente && existente.id !== ignorarId){
        throw new AppError(`esse carro já está cadastrado com essa placa ${placa}`, 409)
    }
}
// o ignorar id é opcional, pois ao criar o carro, não se passa nenhum valor
// mas ao editar se passa o id do carro que está sendo editado


export async function contarVeiculos(usuarioId: string){
    return await prisma.veiculo.count({where: {usuarioId}})
}

export async function listarVeiculos(usuarioId: string){
    return await prisma.veiculo.findMany({where: {usuarioId}, orderBy:{criadoEm: "asc"}})
}

export async function buscarVeiculoPorId(usuarioId: string, veiculoId: string) {
    return procurarVeiculoOuFalhar(usuarioId, veiculoId)
}

export async function criarVeiculo(usuarioId: string, dados: CriarVeiculoInput, ) {
    await procurarPlacaLivre(usuarioId, dados.placa)
    return await prisma.veiculo.create({data: {...dados,usuarioId}})
}

export async function editar(usuarioId: string, id: string, dados: EditarVeiculoInput) {
    const veiculo = await procurarVeiculoOuFalhar(usuarioId, id)

    if (dados.kmAtual !== undefined && dados.kmAtual < veiculo.kmAtual) {
        throw new AppError(`o km não pode diminuir: o km atual é ${veiculo.kmAtual}`, 400)
    }

    if (dados.placa !== undefined) {
        await procurarPlacaLivre(usuarioId, dados.placa, id)
    }

    return prisma.veiculo.update({ where: { id }, data: dados })
}

export async function apagar(usuarioId: string, id: string) {
    await procurarVeiculoOuFalhar(usuarioId, id)

    await prisma.veiculo.delete({ where: { id } })
}
