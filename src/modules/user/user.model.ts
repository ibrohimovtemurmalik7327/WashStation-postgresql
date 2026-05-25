import { Knex } from "knex";
import db from "../../db/connection";
import config from "../../config/config";
import { 
    ICreateUserInput, 
    IPublicUser, 
    IUpdateUserInput, 
    IUser, 
    UserStatus 
} from "./user.types";

const TB_USERS = config.tables.TB_USERS;

const PUBLIC_COLUMNS = [
    'id',
    'username',
    'phone',
    'role',
    'status',
    'created_at',
    'updated_at'
];

class UserModel {
    createUser = async (data: ICreateUserInput, trx?: Knex.Transaction): Promise<IPublicUser> => {
        const query = trx || db;

        const [user] = await query(TB_USERS)
        .insert(data)
        .returning(PUBLIC_COLUMNS);

        return user;
    };

    getUserById = async (id: number, trx?: Knex.Transaction): Promise<IPublicUser | null> => {
        const query = trx || db;

        const user = await query(TB_USERS)
        .select(PUBLIC_COLUMNS)
        .where({ id })
        .first();

        return user ?? null;
    };

    getUsers = async (trx?: Knex.Transaction): Promise<IPublicUser[]> => {
        const query = trx || db;

        return query(TB_USERS)
        .select(PUBLIC_COLUMNS)
        .orderBy('id', 'asc');
    };

    getUserByUsername = async (username: string, trx?: Knex.Transaction): Promise<IPublicUser | null> => {
        const query = trx || db;

        const user =  await query(TB_USERS)
        .select(PUBLIC_COLUMNS)
        .where({ username })
        .first();
        
        return user ?? null;
    };

    getUserByPhone = async (phone: string, trx?: Knex.Transaction): Promise<IPublicUser | null> => {
        const query = trx || db;

        const user = await query(TB_USERS)
        .select(PUBLIC_COLUMNS)
        .where({ phone })
        .first();

        return user ?? null;
    };

    getByIdWithPassword = async (id: number, trx?: Knex.Transaction): Promise<IUser | null> => {
        const query = trx || db;

        const user = await query(TB_USERS)
        .select(...PUBLIC_COLUMNS, 'password_hash')
        .where({ id })
        .first();

        return user ?? null;
    };

    getByPhoneWithPassword = async (phone: string, trx?: Knex.Transaction): Promise<IUser | null> => {
        const query = trx || db;

        const user = await query(TB_USERS)
        .select(...PUBLIC_COLUMNS, 'password_hash')
        .where({ phone })
        .first();

        return user ?? null;
    };

    updateUser = async (id: number, data: IUpdateUserInput, trx?: Knex.Transaction): Promise<IPublicUser> => {
        const query = trx || db;

        const [user] = await query(TB_USERS)
        .where({ id })
        .update({
            ...data,
            updated_at: db.fn.now()
        }).returning(PUBLIC_COLUMNS);

        return user;
    };

    changeUserPassword = async (id: number, password_hash: string, trx?: Knex.Transaction): Promise<IPublicUser> => {
        const query = trx || db;

        const [user] = await query(TB_USERS)
        .where({ id })
        .update({
            password_hash,
            updated_at: db.fn.now()
        }).returning(PUBLIC_COLUMNS);

        return user;
    };

    deactivateUser = async (id: number, trx?: Knex.Transaction): Promise<IPublicUser> => {
        const query = trx || db;

        const [user] = await query(TB_USERS)
        .where({ id })
        .update({
            status: UserStatus.INACTIVE,
            updated_at: db.fn.now()
        }).returning(PUBLIC_COLUMNS);

        return user;
    };
}

export default new UserModel();