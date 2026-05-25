import { Knex } from 'knex';

export const up = async (knex: Knex): Promise<void> => {
    await knex.raw(`
        ALTER TABLE tb_machines 
        DROP CONSTRAINT IF EXISTS tb_machines_availability_check
    `);

    await knex.raw(`
        ALTER TABLE tb_machines 
        ADD CONSTRAINT tb_machines_availability_check 
        CHECK (availability IN ('idle', 'reserved', 'in_use'))
    `);
};

export const down = async (knex: Knex): Promise<void> => {
    await knex.raw(`
        ALTER TABLE tb_machines 
        DROP CONSTRAINT IF EXISTS tb_machines_availability_check
    `);

    await knex.raw(`
        ALTER TABLE tb_machines 
        ADD CONSTRAINT tb_machines_availability_check 
        CHECK (availability IN ('idle', 'in_use'))
    `);
};