
import type { ALUOperation } from './ALU';

export interface DecodedInstruction {

    instruction: number;

    opcode: number;
    rd: number;
    funct3: number;
    rs1: number;
    rs2: number;
    funct7: number;

    aluOperation: ALUOperation | null;

    regWrite: boolean;
    valid: boolean;
}

export default class InstructionDecoder {

    public static decode(
        instruction: number
    ): DecodedInstruction {

        instruction = instruction >>> 0;

        const opcode = instruction & 0x7F;

        const rd =
            (instruction >>> 7) & 0x1F;

        const funct3 =
            (instruction >>> 12) & 0x07;

        const rs1 =
            (instruction >>> 15) & 0x1F;

        const rs2 =
            (instruction >>> 20) & 0x1F;

        const funct7 =
            (instruction >>> 25) & 0x7F;

        let aluOperation: ALUOperation | null = null;

        if (opcode === 0x33) {

            aluOperation = this.decodeRType(
                funct3,
                funct7
            );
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
}
