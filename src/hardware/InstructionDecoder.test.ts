
import { describe, it, expect } from 'vitest';

import InstructionDecoder from './InstructionDecoder';

import type { ALUOperation } from './ALU';


function encodeRType(
    funct7: number,
    rs2: number,
    rs1: number,
    funct3: number,
    rd: number,
    opcode: number = 0x33
): number {

    return (
        (funct7 << 25) |
        (rs2 << 20) |
        (rs1 << 15) |
        (funct3 << 12) |
        (rd << 7) |
        opcode
    ) >>> 0;
}


describe('Instruction Decoder', () => {

    it('extracts all fields from a known instruction', () => {

        const decoded =
            InstructionDecoder.decode(0x01468B33);

        expect(decoded.instruction).toBe(0x01468B33);

        expect(decoded.opcode).toBe(0x33);
        expect(decoded.rd).toBe(22);
        expect(decoded.rs1).toBe(13);
        expect(decoded.rs2).toBe(20);
        expect(decoded.funct3).toBe(0);
        expect(decoded.funct7).toBe(0);

        expect(decoded.aluOperation).toBe('ADD');
        expect(decoded.regWrite).toBe(true);
        expect(decoded.valid).toBe(true);
    });


    const operations: [
        ALUOperation,
        number,
        number
    ][] = [

        ['ADD',  0b000, 0x00],
        ['SUB',  0b000, 0x20],
        ['SLL',  0b001, 0x00],
        ['SLT',  0b010, 0x00],
        ['SLTU', 0b011, 0x00],
        ['XOR',  0b100, 0x00],
        ['SRL',  0b101, 0x00],
        ['SRA',  0b101, 0x20],
        ['OR',   0b110, 0x00],
        ['AND',  0b111, 0x00]
    ];


    it.each(operations)(
        'decodes %s correctly',
        (operation, funct3, funct7) => {

            const instruction = encodeRType(
                funct7,
                2,
                1,
                funct3,
                3
            );

            const decoded =
                InstructionDecoder.decode(instruction);

            expect(decoded.aluOperation).toBe(operation);

            expect(decoded.rs1).toBe(1);
            expect(decoded.rs2).toBe(2);
            expect(decoded.rd).toBe(3);

            expect(decoded.valid).toBe(true);
            expect(decoded.regWrite).toBe(true);
        }
    );


    it('decodes register x0 correctly', () => {

        const instruction = encodeRType(
            0, 0, 0, 0, 0
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.rs1).toBe(0);
        expect(decoded.rs2).toBe(0);
        expect(decoded.rd).toBe(0);

        expect(decoded.valid).toBe(true);
    });


    it('decodes register x31 correctly', () => {

        const instruction = encodeRType(
            0, 31, 31, 0, 31
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.rs1).toBe(31);
        expect(decoded.rs2).toBe(31);
        expect(decoded.rd).toBe(31);
    });


    it('extracts independent register addresses', () => {

        const instruction = encodeRType(
            0, 31, 0, 0, 15
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.rs1).toBe(0);
        expect(decoded.rs2).toBe(31);
        expect(decoded.rd).toBe(15);
    });


    it('rejects unsupported opcodes', () => {

        const instruction = encodeRType(
            0, 2, 1, 0, 3, 0x13
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.valid).toBe(false);
        expect(decoded.regWrite).toBe(false);
        expect(decoded.aluOperation).toBeNull();
    });


    it('rejects unsupported funct7 values', () => {

        const instruction = encodeRType(
            0x01, 2, 1, 0, 3
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.valid).toBe(false);
        expect(decoded.regWrite).toBe(false);
        expect(decoded.aluOperation).toBeNull();
    });


    it('rejects invalid funct3 and funct7 combinations', () => {

        const instruction = encodeRType(
            0x20, 2, 1, 0b111, 3
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.valid).toBe(false);
        expect(decoded.regWrite).toBe(false);
        expect(decoded.aluOperation).toBeNull();
    });


    it('rejects an all-zero instruction', () => {

        const decoded =
            InstructionDecoder.decode(0x00000000);

        expect(decoded.valid).toBe(false);
        expect(decoded.regWrite).toBe(false);
    });


    it('rejects an all-one instruction', () => {

        const decoded =
            InstructionDecoder.decode(0xFFFFFFFF);

        expect(decoded.valid).toBe(false);
        expect(decoded.regWrite).toBe(false);
    });


    it('normalizes the instruction to 32 bits', () => {

        const decoded =
            InstructionDecoder.decode(0x101468B33);

        expect(decoded.instruction).toBe(0x01468B33);
        expect(decoded.aluOperation).toBe('ADD');
        expect(decoded.valid).toBe(true);
    });


    it('distinguishes ADD and SUB encodings', () => {

        const add =
            InstructionDecoder.decode(0x01468B33);

        const sub =
            InstructionDecoder.decode(0x41468B33);

        expect(add.aluOperation).toBe('ADD');
        expect(sub.aluOperation).toBe('SUB');

        expect(add.funct3).toBe(sub.funct3);

        expect(add.funct7).not.toBe(sub.funct7);
    });

});

