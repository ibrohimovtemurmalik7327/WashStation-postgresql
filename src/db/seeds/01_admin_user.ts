import { Knex } from "knex";
import bcrypt from "bcryptjs";
import config from "../../config/config";

const TB_USERS = config.tables.TB_USERS;

export async function seed(knex: Knex): Promise<void> {
    await knex(TB_USERS).where({ username: 'ibrohimov7327' }).delete();

    const password_hash = await bcrypt.hash('Never7327@', config.bcrypt.cost);

    await knex(TB_USERS).insert({
        username:      'ibrohimov7327',
        phone:         '+998945717327',
        password_hash,
        role:          'admin',
        status:        'active',
    });
}