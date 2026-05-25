import Joi from "joi";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const dateField = (required = true) => {
    const field = Joi.string()
        .pattern(dateRegex)
        .custom((value, helpers) => {
            const today = new Date().toISOString().split('T')[0];
            if (value < today) {
                return helpers.error('date.past');
            }
            return value;
        })
        .messages({
            'string.base':         'date must be a string',
            'string.empty':        'date is required',
            'string.pattern.base': 'date must be in YYYY-MM-DD format',
            'date.past':           'date cannot be in the past',
            'any.required':        'date is required'
        });

    return required ? field.required() : field.optional();
};

export const bookingIdParamSchema = Joi.object({
    id: Joi.number()
        .integer()
        .positive()
        .required()
        .messages({
            'number.base':     'id must be a number',
            'number.integer':  'id must be an integer',
            'number.positive': 'id must be a positive number',
            'any.required':    'id is required'
        })
});

export const branchIdParamSchema = Joi.object({
    branch_id: Joi.number()
        .integer()
        .positive()
        .required()
        .messages({
            'number.base':     'branch_id must be a number',
            'number.integer':  'branch_id must be an integer',
            'number.positive': 'branch_id must be a positive number',
            'any.required':    'branch_id is required'
        })
});

export const dateQuerySchema = Joi.object({
    date: dateField(false)
});