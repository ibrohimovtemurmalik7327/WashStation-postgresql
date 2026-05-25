import { Knex } from 'knex';

export const up = async (knex: Knex): Promise<void> => {
    await knex.schema.createTable('tb_payment_machines', (table) => {
        table.bigIncrements('id').primary();
        table.bigInteger('payment_id').notNullable()
            .references('id').inTable('tb_payments').onDelete('CASCADE');
        table.bigInteger('machine_id').notNullable()
            .references('id').inTable('tb_machines').onDelete('CASCADE');
        table.integer('capacity_kg').notNullable();
        table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    });
};

export const down = async (knex: Knex): Promise<void> => {
    await knex.schema.dropTableIfExists('tb_payment_machines');
};