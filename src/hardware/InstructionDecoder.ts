
import type { ALUOperation } from './ALU';


export type InstructionFormat = 'R' | 'I';


export interface DecodedInstruction {

    instruction: number;

    opcode: number;

    rd: number;

    funct3: number;

    rs1: number;

    rs2: number;

    funct7: number;

    format: InstructionFormat | null;

    immediate: number;

    useImmediate: boolean;

    mnemonic: string | null;

    aluOperation: ALUOperation | null;

    regWrite: boolean;

    valid: boolean;
}


export default class InstructionDecoder {

    public static decode(
        instruction: number
    ): DecodedInstruction {

        instruction = instruction >>> 0;


        // Extract instruction fields.

        const opcode = instruction & 0x7F;

        const rd = (instruction >>> 7) & 0x1F;

        const funct3 = (instruction >>> 12) & 0x07;

        const rs1 = (instruction >>> 15) & 0x1F;

        const rs2 = (instruction >>> 20) & 0x1F;

        const funct7 = (instruction >>> 25) & 0x7F;


        let format: InstructionFormat | null = null;

        let immediate = 0;

        let useImmediate = false;

        let mnemonic: string | null = null;

        let aluOperation: ALUOperation | null = null;


        // R-type register-register instructions.

        if (opcode === 0x33) {

            format = 'R';

            aluOperation = this.decodeRType(
                funct3,
                funct7
            );

            mnemonic = aluOperation;
        }


        // I-type arithmetic instructions.

        else if (opcode === 0x13) {

            format = 'I';

            useImmediate = true;

            immediate = instruction >> 20;


            aluOperation = this.decodeIType(
                funct3,
                funct7
            );


            // Shift-immediate instructions use
            // a five-bit shift amount.

            if (
                funct3 === 0b001 ||
                funct3 === 0b101
            ) {

                immediate =
                    (instruction >>> 20) & 0x1F;
            }


            if (aluOperation !== null) {

                mnemonic = aluOperation === 'SLTU'
                    ? 'SLTIU'
                    : `${aluOperation}I`;
            }
        }


        const valid = aluOperation !== null;


        return {

            instruction,

            opcode,

            rd,

            funct3,

            rs1,

            rs2,

            funct7,

            format,

            immediate,

            useImmediate,

            mnemonic,

            aluOperation,

            regWrite: valid,

            valid
        };
    }


    private static decodeRType(

        funct3: number,

        funct7: number

    ): ALUOperation | null {

        if (funct7 === 0x00) {

            switch (funct3) {

                case 0b000: return 'ADD';

                case 0b001: return 'SLL';

                case 0b010: return 'SLT';

                case 0b011: return 'SLTU';

                case 0b100: return 'XOR';

                case 0b101: return 'SRL';

                case 0b110: return 'OR';

                case 0b111: return 'AND';
            }
        }


        if (funct7 === 0x20) {

            switch (funct3) {

                case 0b000: return 'SUB';

                case 0b101: return 'SRA';
            }
        }


        return null;
    }


    private static decodeIType(

        funct3: number,

        funct7: number

    ): ALUOperation | null {

        switch (funct3) {

            case 0b000:

                return 'ADD';


            case 0b001:

                return funct7 === 0x00
                    ? 'SLL'
                    : null;


            case 0b010:

                return 'SLT';


            case 0b011:

                return 'SLTU';


            case 0b100:

                return 'XOR';


            case 0b101:

                if (funct7 === 0x00) {

                    return 'SRL';
                }

                if (funct7 === 0x20) {

                    return 'SRA';
                }

                return null;


            case 0b110:

                return 'OR';


            case 0b111:

                return 'AND';


            default:

                return null;
        }
    }
}

