
export type ALUOperation =
    | 'ADD'
    | 'SUB'
    | 'AND'
    | 'OR'
    | 'XOR'
    | 'SLL'
    | 'SRL'
    | 'SRA'
    | 'SLT'
    | 'SLTU';

export type ALUWidth = 8 | 32;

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
        operation: ALUOperation,
        width: ALUWidth = 8
    ): ALUResult {

        const mask =
            width === 8 ? 0xFF : 0xFFFFFFFF;

        const signBit =
            width === 8 ? 0x80 : 0x80000000;

        a = (a & mask) >>> 0;
        b = (b & mask) >>> 0;

        const signedA = this.toSigned(a, width);
        const signedB = this.toSigned(b, width);

        const shiftAmount = b & (width - 1);

        let result = 0;
        let carry = false;
        let overflow = false;

        switch (operation) {

            case 'ADD':

                result = a + b;

                carry = result > mask;

                overflow =
                    (~(a ^ b) & (a ^ result) & signBit) !== 0;

                break;

            case 'SUB':

                result = a - b;

                carry = a >= b;

                overflow =
                    ((a ^ b) & (a ^ result) & signBit) !== 0;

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

            case 'SLL':

                result = a << shiftAmount;

                break;

            case 'SRL':

                result = a >>> shiftAmount;

                break;

            case 'SRA':

                result = signedA >> shiftAmount;

                break;

            case 'SLT':

                result = signedA < signedB ? 1 : 0;

                break;

            case 'SLTU':

                result = a < b ? 1 : 0;

                break;
        }

        result = (result & mask) >>> 0;

        return {

            result,

            zero: result === 0,

            negative: (result & signBit) !== 0,

            carry,

            overflow
        };
    }

    private static toSigned(
        value: number,
        width: ALUWidth
    ): number {

        const signBit = 2 ** (width - 1);

        return value >= signBit
            ? value - 2 ** width
            : value;
    }
}

