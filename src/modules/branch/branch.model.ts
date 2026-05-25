import { Knex } from "knex";
import db from "../../db/connection";
import config from "../../config/config";
import { 
    BranchStatus, 
    IBranch, 
    ICreateBranchDto, 
    IUpdateBranchDto 
} from "./branch.types";

const TB_BRANCHES = config.tables.TB_BRANCHES;

class BranchModel {
    createBranch = async (data: ICreateBranchDto, trx?: Knex.Transaction): Promise<IBranch> => {
        const query = trx || db;

        const [branch] = await query(TB_BRANCHES)
        .insert(data)
        .returning('*');

        return branch;
    };

    getBranchById = async (id: number, trx?: Knex.Transaction): Promise<IBranch | null> => {
        const query = trx || db;

        const branch = await query(TB_BRANCHES)
        .where({ id })
        .first();

        return branch ?? null;
    };

    getBranches = async (trx?: Knex.Transaction): Promise<IBranch[]> => {
        const query = trx || db;

        const branches = await query(TB_BRANCHES)
        .orderBy('id', 'asc');

        return branches;
    };

    getActiveBranches = async (trx?: Knex.Transaction): Promise<IBranch[]> => {
        const query = trx || db;

        const branches = await query(TB_BRANCHES)
        .where({ 
            status: BranchStatus.ACTIVE
        }).orderBy('id', 'asc');

        return branches;
    };

    updateBranch = async (id: number, data: IUpdateBranchDto, trx?: Knex.Transaction): Promise<IBranch> => {
        const query = trx || db;

        const [branch] = await query(TB_BRANCHES)
        .where({ id })
        .update({
            ...data,
            updated_at: db.fn.now()
        })
        .returning('*');

        return branch;
    };

    deactivateBranch = async (id: number, trx?: Knex.Transaction): Promise<IBranch> => {
        const query = trx || db;

        const [branch] = await query(TB_BRANCHES)
        .where({ id })
        .update({
            status: BranchStatus.INACTIVE,
            updated_at: db.fn.now()
        }).returning('*');

        return branch;
    };

    getBranchByPhone = async (phone: string, trx?: Knex.Transaction): Promise<IBranch | null> => {
        const query = trx || db;

        const branch = await query(TB_BRANCHES)
        .where({ phone })
        .first();

        return branch ?? null;
    };
}

export default new BranchModel();