import 'reflect-metadata';
import { DataSource } from 'typeorm';

const KEY_SEPARATOR = ':';

const dataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'hiten1234',
    database: 'iot',
    synchronize: false,
    logging: false,
});

async function main() {
    await dataSource.initialize();

    const rows = await dataSource.query(
        `
        SELECT id, "assetId", "virtualDeviceId",
               "sourceAttribute", "alertId", "openDateTime"
        FROM current_open_alert
        `
    );

    for (const row of rows) {
        const newId =
            [
                row.assetId,
                row.virtualDeviceId ?? '',
                row.sourceAttribute ?? '',
                row.alertId,
                new Date(row.openDateTime)
            ].join(KEY_SEPARATOR)

        await dataSource.query(
            `UPDATE current_open_alert SET id = $1 WHERE id = $2`,
            [newId, row.id],
        );
        console.log(`Updated: ${row.id} -> ${newId}`);
    }

    console.log('Update completed');
    await dataSource.destroy();
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
