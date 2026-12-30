import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse';
import { DataSource } from 'typeorm';
import 'dotenv/config';

const AppDataSource = new DataSource({
    type: process.env.DB_TYPE as 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// const AppDataSource = new DataSource({
//     type: 'postgres',
//     host: '192.168.11.25',
//     port: 5432,
//     username: 'hermes',
//     password: 'hermes123',
//     database: 'deviot',
//     synchronize: false,
//     logging: false,
// });

type CsvRow = {
    assetId?: string;
    min?: string;
};

// const FILE_PATH = path.join(__dirname, 'Asset wise First telemetry time.csv');
// const FILE_PATH = path.join(__dirname, 'deviot-asset-time.csv');
const FILE_PATH = path.join(__dirname, 'test.csv');

// Without --apply everything is rolled back (dry run)
const APPLY = process.argv.includes('--apply');

async function readCsv(filePath: string): Promise<CsvRow[]> {
    return new Promise((resolve, reject) => {
        const rows: CsvRow[] = [];

        fs.createReadStream(filePath)
            .on('error', reject)
            .pipe(parse({ columns: true, skip_empty_lines: true, trim: true }))
            .on('data', (row) => rows.push(row))
            .on('end', () => resolve(rows))
            .on('error', reject);
    });
}

async function runUpdate() {
    const rows = await readCsv(FILE_PATH);
    console.log(`CSV rows: ${rows.length}`);

    let updated = 0;
    let skipped = 0;

    for (const row of rows) {
        const id = row.assetId?.trim();
        const date = new Date((row.min ?? ''));

        let count: number;

        if (APPLY) {
            [, count] = await AppDataSource.query(
                `
                    UPDATE asset
                    SET "telemetryStartDate" = $2
                    WHERE id = $1
                    AND "telemetryStartDate" IS NULL
                `,
                [id, date],
            );
        } else {
            const found = await AppDataSource.query(
                `SELECT 1 FROM asset WHERE id = $1 AND "telemetryStartDate" IS NULL`,
                [id],
            );
            count = found.length;
        }

        if (count > 0) {
            updated += count;
        } else {
            skipped++;
        }
    }

    console.log(`Skipped: ${skipped}`);
    console.log(`${APPLY ? 'Updated' : 'DRY RUN, would update'}: ${updated}`);
}

async function main() {
    try {
        await AppDataSource.initialize();
        console.log('Database connected');

        await runUpdate();
    } catch (error) {
        console.error('Error while updating telemetryStartDate:', error);
        process.exitCode = 1;
    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
            console.log('Database connection closed');
        }
    }
}

main();