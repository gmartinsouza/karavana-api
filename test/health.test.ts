import { afterAll, beforeAll, expect, test } from 'bun:test'
import { buildApp } from '../src/app'

const app = buildApp()

beforeAll(async () => {
    await app.ready()
})

afterAll(async () => {
    await app.close()
})

test('GET /health responde ok sem precisar de token', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/health' })

    expect(resposta.statusCode).toBe(200)
    expect(resposta.json()).toEqual({ status: 'ok' })
})