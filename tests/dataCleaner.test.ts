import { transformRecord, processFile } from '../src/DataCleaner'
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'fs'
import { join } from 'path'
import { InputRecord } from "../src/types"

describe('transformRecord (pure)', () => {
    it('drops all PII and keeps only the whitelisted fields', () => {
        const input: InputRecord = {
            user_id: 1,
            organisation_id: 2,
            steps_data: [{ date_time: '2022-08-15 10:53', count: 563 }],
            forename: 'John',
            surname: 'Smith',
            email: 'john.smith@company.com',
            age: 53,
            zip_postcode: 'HD21 8QU'
        }

        const out = transformRecord(input)
        expect(out).toEqual({
            user_id: 1,
            organisation_id: 2,
            steps_data: [{ date_time: '2022-08-15 10:53', count: 563 }]
        })

        expect((out as any).email).toBeUndefined()
    })

    it('handles missing steps_data by emitting empty array', () => {
        const input: InputRecord = { user_id: 10, organisation_id: 20 }
        const out = transformRecord(input)
        expect(out.steps_data).toEqual([])
    })
})

describe('processFile (I/O)', () => {
    const inputDir = 'data/input'
    const outputDir = 'data/output'
    const filename = 'test_data.json'

    beforeAll(() => {
        mkdirSync(inputDir, { recursive: true })
        mkdirSync(outputDir, { recursive: true })
        writeFileSync(
            join(inputDir, filename),
            JSON.stringify(
                [
                    {
                        user_id: 112,
                        organisation_id: 53,
                        forename: 'John',
                        surname: 'Smith',
                        email: 'john.smith@company.com',
                        age: 53,
                        zip_postcode: 'HD21 8QU',
                        steps_data: [
                            { date_time: '2022-08-15 10:53', count: 563 },
                            { date_time: '2022-08-15 07:28', count: 200 }
                        ]
                    }
                ],
                null,
                2
            ) + '\n',
            'utf-8'
        )
    })

    afterAll(() => {
        try { rmSync(outputDir, { recursive: true, force: true }) } catch {}
        try { rmSync(inputDir, { recursive: true, force: true }) } catch {}
    })

    it('writes the output with the SAME filename into output dir and strips PII', () => {
        const { outputPath, count } = processFile(inputDir, outputDir, filename)
        expect(outputPath).toBe(join(outputDir, filename))
        expect(count).toBe(1)

        const written = JSON.parse(readFileSync(outputPath, 'utf-8'))
        expect(written).toEqual([
            {
                user_id: 112,
                organisation_id: 53,
                steps_data: [
                    { date_time: '2022-08-15 10:53', count: 563 },
                    { date_time: '2022-08-15 07:28', count: 200 }
                ]
            }
        ])

        const keys = Object.keys(written[0])
        expect(keys).toEqual(['user_id', 'organisation_id', 'steps_data'])
    })
})
