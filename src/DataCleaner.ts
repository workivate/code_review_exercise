import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { basename, join, resolve } from 'path'
import { InputRecord, OutputRecord } from "./types"

/** Pure mapper: drop all PII by whitelisting allowed keys only. */
export function transformRecord(rec: InputRecord): OutputRecord {
    return {
        user_id: rec.user_id,
        organisation_id: rec.organisation_id,
        steps_data: Array.isArray(rec.steps_data) ? rec.steps_data : []
    };
}

/** Process a single file: read JSON, map, and write JSON with same filename. */
export function processFile(
    inputDir: string,
    outputDir: string,
    filename: string
): { outputPath: string; count: number } {
    const safeIn = resolve(inputDir)
    const safeOut = resolve(outputDir)
    const inPath = resolve(safeIn, filename)

    const raw = readFileSync(inPath, 'utf-8')
    let data: unknown

    try {
        data = JSON.parse(raw);
    } catch (e) {
        throw new Error(`Invalid JSON in ${filename}: ${(e as Error).message}`)
    }

    if (!Array.isArray(data)) {
        throw new Error(`Expected array of records in ${filename}`)
    }

    const transformed = (data as InputRecord[]).map(transformRecord)

    mkdirSync(safeOut, { recursive: true })

    const outPath = join(safeOut, basename(filename))

    writeFileSync(outPath, JSON.stringify(transformed, null, 2) + '\n', 'utf-8')

    return { outputPath: outPath, count: transformed.length }
}
