// import 'reflect-metadata';
// import * as fs from 'fs';
// import * as path from 'path';
// import { parse } from 'csv-parse';
// import { DataSource } from 'typeorm';

// const AppDataSource = new DataSource({
//     type: 'postgres',
//     host: 'localhost',
//     port: 5432,
//     username: 'postgres',
//     password: 'hiten1234',
//     database: 'iot',
//     synchronize: false,
//     logging: false,
// });

// type CsvRow = {
//     assetId: string;
//     min: string;
// };

// type ValidRow = {
//     assetId: string;
//     telemetryStartDate: string;
// };

// const FILE_PATH = path.join(__dirname, 'Asset wise First telemetry time.csv');

// async function readCsv(filePath: string): Promise<CsvRow[]> {
//     return new Promise((resolve, reject) => {
//         const rows: CsvRow[] = [];

//         fs.createReadStream(filePath)
//             .pipe(
//                 parse({
//                     columns: true,
//                     skip_empty_lines: true,
//                     trim: true,
//                 }),
//             )
//             .on('data', (row: CsvRow) => {
//                 rows.push(row);
//             })
//             .on('end', () => resolve(rows))
//             .on('error', (err) => reject(err));
//     });
// }

// function getValidRows(rows: CsvRow[]): ValidRow[] {
//     return rows
//         .map((row) => {
//             const assetId = row.assetId?.trim();
//             const rawDate = row.min?.trim();

//             if (!assetId || !rawDate) {
//                 return null;
//             }
//             //
//             // Validate the original date value.
//             if (Number.isNaN(Date.parse(rawDate))) {
//                 console.log(`Invalid date for asset: ${assetId}`);
//                 return null;
//             }

//             // Asset.telemetryStartDate is a PostgreSQL timestamp
//             // without time zone, as defined by the TypeORM entity.
//             // Preserve the local timestamp from the CSV.
//             const telemetryStartDate = rawDate.replace(
//                 /(?:Z|[+-]\d{2}:\d{2})$/i,
//                 '',
//             );

//             return {
//                 assetId,
//                 telemetryStartDate,
//             };
//         })
//         .filter((row): row is ValidRow => row !== null);
// }

// async function runUpdate() {
//     console.log('Started asset telemetryStartDate update');

//     const rows = await readCsv(FILE_PATH);

//     console.log(`Total CSV rows: ${rows.length}`);
//     //
//     const validRows = getValidRows(rows);

//     console.log(`Valid CSV rows: ${validRows.length}`);

//     if (!validRows.length) {
//         console.log('No valid records found. Nothing to update.');
//         return;
//     }

//     let totalUpdated = 0;
//     let totalSkipped = 0;
//     let totalNotFound = 0;

//     const batchSize = 500;

//     for (let i = 0; i < validRows.length; i += batchSize) {
//         const batch = validRows.slice(i, i + batchSize);

//         for (const row of batch) {
//             const result = await AppDataSource.query(
//                 `
//                 UPDATE asset
//                 SET "telemetryStartDate" = $2::timestamp
//                 WHERE id = $1
//                   AND "telemetryStartDate" IS NULL
//                 RETURNING id
//                 `,
//                 [
//                     row.assetId,
//                     row.telemetryStartDate,
//                 ],
//             );

//             if (result.length > 0) {
//                 totalUpdated++;

//                 console.log(
//                     `Updated: ${row.assetId} -> ${row.telemetryStartDate}`,
//                 );
//             } else {
//                 // Determine whether the asset exists but already
//                 // has telemetryStartDate populated.
//                 const existingAsset = await AppDataSource.query(
//                     `
//                     SELECT id
//                     FROM asset
//                     WHERE id = $1
//                     `,
//                     [row.assetId],
//                 );

//                 if (existingAsset.length > 0) {
//                     totalSkipped++;

//                     console.log(
//                         `Skipped: ${row.assetId} - telemetryStartDate already exists`,
//                     );
//                 } else {
//                     totalNotFound++;

//                     console.log(
//                         `Not found: ${row.assetId}`,
//                     );
//                 }
//             }
//         }

//         console.log(
//             `Processed batch ${Math.floor(i / batchSize) + 1} / ${Math.ceil(validRows.length / batchSize)}`,
//         );
//     }

//     console.log('\n========== UPDATE SUMMARY ==========');

//     console.log({
//         totalCsvRows: rows.length,
//         validRows: validRows.length,
//         updatedCount: totalUpdated,
//         skippedCount: totalSkipped,
//         notFoundCount: totalNotFound,
//     });

//     console.log('====================================');
// }

// async function main() {
//     try {
//         await AppDataSource.initialize();

//         console.log('Database connected');

//         await runUpdate();
//     } catch (error) {
//         console.error(
//             'Error while updating asset telemetryStartDate:',
//             error,
//         );
//     } finally {
//         if (AppDataSource.isInitialized) {
//             await AppDataSource.destroy();

//             console.log('Database connection closed');
//         }
//     }
// }

// main();
