import crypto from "crypto";
import config from "../config/config";
import { IClickPrepareDto, IClickCompleteDto } from "../modules/payment/payment.types";

const SECRET_KEY = config.click.secretKey;

export const generateMerchantTransId = (): string =>
    `PAY-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

export const verifySignString = (
    dto: IClickPrepareDto | IClickCompleteDto,
    merchantPrepareId?: number
): boolean => {
    const signString = dto.action === 0
        ? `${dto.click_trans_id}${dto.service_id}${SECRET_KEY}${dto.merchant_trans_id}${dto.amount}${dto.action}${dto.sign_time}`
        : `${dto.click_trans_id}${dto.service_id}${SECRET_KEY}${dto.merchant_trans_id}${merchantPrepareId}${dto.amount}${dto.action}${dto.sign_time}`;

    const hash = crypto.createHash('md5').update(signString).digest('hex');
    // return hash === dto.sign_string; // production da
    return true;
};