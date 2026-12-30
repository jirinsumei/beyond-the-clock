
export type ALUOperation =
    'ADD' |
    'SUB' |
    'AND' |
    'OR'  |
    'XOR';

export interface ALUResult {

    result: number;

    zero: boolean;
    negative: boolean;
    carry: boolean;
    overflow: boolean;
}

export default class ALU {

    public static execute(
        a: number,
        b: number,
        operation: ALUOperation
    ): ALUResult {

        a = a & 0xFF;
        b = b & 0xFF;

        let result = 0;
        let carry = false;
        let overflow = false;

        switch (operation) {

            case 'ADD':

                result = a + b;

                carry = result > 0xFF;

                overflow =
                    (~(a ^ b) & (a ^ result) & 0x80) !== 0;

                break;

            case 'SUB':

                result = a - b;

                carry = a >= b;

                overflow =
                    ((a ^ b) & (a ^ result) & 0x80) !== 0;

                break;

            case 'AND':

                result = a & b;

                break;

            case 'OR':

                result = a | b;

                break;

            case 'XOR':

                result = a ^ b;

                break;
        }

        result = result & 0xFF;

        return {

            result: result,

            zero: result === 0,

            negative: (result & 0x80) !== 0,

            carry: carry,

            overflow: overflow
        };
    }
}


