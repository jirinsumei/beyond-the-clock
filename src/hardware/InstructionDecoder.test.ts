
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

            ['ADD', 0b000, 0x00],
            ['SUB', 0b000, 0x20],
            ['SLL', 0b001, 0x00],
            ['SLT', 0b010, 0x00],
            ['SLTU', 0b011, 0x00],
            ['XOR', 0b100, 0x00],
            ['SRL', 0b101, 0x00],
            ['SRA', 0b101, 0x20],
            ['OR', 0b110, 0x00],
            ['AND', 0b111, 0x00]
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


    it('rejects unsupported load instructions', () => {

        const decoded =
            InstructionDecoder.decode(0x00002083);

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


describe('I-type instruction decoding', () => {

    function encodeIType(
        immediate: number,
        rs1: number,
        funct3: number,
        rd: number
    ): number {

        return (

            ((immediate & 0xFFF) << 20) |
            (rs1 << 15) |
            (funct3 << 12) |
            (rd << 7) |
            0x13

        ) >>> 0;
    }


    it('decodes a known ADDI instruction', () => {

        // addi x1, x0, 13

        const decoded =
            InstructionDecoder.decode(0x00D00093);

        expect(decoded.opcode).toBe(0x13);

        expect(decoded.format).toBe('I');

        expect(decoded.mnemonic).toBe('ADDI');

        expect(decoded.aluOperation).toBe('ADD');

        expect(decoded.rs1).toBe(0);

        expect(decoded.rd).toBe(1);

        expect(decoded.immediate).toBe(13);

        expect(decoded.useImmediate).toBe(true);

        expect(decoded.regWrite).toBe(true);

        expect(decoded.valid).toBe(true);
    });


    const operations = [

        {
            mnemonic: 'ADDI',
            operation: 'ADD',
            funct3: 0,
            encodedImmediate: 13,
            expectedImmediate: 13
        },

        {
            mnemonic: 'SLLI',
            operation: 'SLL',
            funct3: 1,
            encodedImmediate: 5,
            expectedImmediate: 5
        },

        {
            mnemonic: 'SLTI',
            operation: 'SLT',
            funct3: 2,
            encodedImmediate: -5,
            expectedImmediate: -5
        },

        {
            mnemonic: 'SLTIU',
            operation: 'SLTU',
            funct3: 3,
            encodedImmediate: -1,
            expectedImmediate: -1
        },

        {
            mnemonic: 'XORI',
            operation: 'XOR',
            funct3: 4,
            encodedImmediate: 255,
            expectedImmediate: 255
        },

        {
            mnemonic: 'SRLI',
            operation: 'SRL',
            funct3: 5,
            encodedImmediate: 5,
            expectedImmediate: 5
        },

        {
            mnemonic: 'SRAI',
            operation: 'SRA',
            funct3: 5,
            encodedImmediate: 0x405,
            expectedImmediate: 5
        },

        {
            mnemonic: 'ORI',
            operation: 'OR',
            funct3: 6,
            encodedImmediate: 15,
            expectedImmediate: 15
        },

        {
            mnemonic: 'ANDI',
            operation: 'AND',
            funct3: 7,
            encodedImmediate: 255,
            expectedImmediate: 255
        }
    ];


    it.each(operations)(

        'decodes $mnemonic correctly',

        ({
            mnemonic,
            operation,
            funct3,
            encodedImmediate,
            expectedImmediate
        }) => {

            const instruction = encodeIType(

                encodedImmediate,
                1,
                funct3,
                3
            );

            const decoded =
                InstructionDecoder.decode(instruction);

            expect(decoded.mnemonic).toBe(mnemonic);

            expect(decoded.aluOperation).toBe(operation);

            expect(decoded.immediate).toBe(
                expectedImmediate
            );

            expect(decoded.format).toBe('I');

            expect(decoded.rs1).toBe(1);

            expect(decoded.rd).toBe(3);

            expect(decoded.useImmediate).toBe(true);

            expect(decoded.regWrite).toBe(true);

            expect(decoded.valid).toBe(true);
        }
    );


    it.each([

        -2048,
        -100,
        -5,
        -1,
        0,
        1,
        677,
        2047

    ])('correctly sign extends immediate %i', value => {

        const instruction = encodeIType(
            value, 1, 0, 3
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.immediate).toBe(value);

        expect(decoded.valid).toBe(true);
    });


    it('supports the highest register addresses', () => {

        const instruction = encodeIType(
            13, 31, 0, 31
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.rs1).toBe(31);

        expect(decoded.rd).toBe(31);
    });


    it('supports a shift amount of zero', () => {

        const instruction = encodeIType(
            0, 1, 1, 3
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.mnemonic).toBe('SLLI');

        expect(decoded.immediate).toBe(0);

        expect(decoded.valid).toBe(true);
    });


    it('supports a shift amount of 31', () => {

        const instruction = encodeIType(
            31, 1, 1, 3
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.mnemonic).toBe('SLLI');

        expect(decoded.immediate).toBe(31);

        expect(decoded.valid).toBe(true);
    });


    it('distinguishes SRLI from SRAI', () => {

        const logical = InstructionDecoder.decode(

            encodeIType(5, 1, 5, 3)
        );

        const arithmetic = InstructionDecoder.decode(

            encodeIType(0x405, 1, 5, 3)
        );

        expect(logical.mnemonic).toBe('SRLI');

        expect(arithmetic.mnemonic).toBe('SRAI');

        expect(logical.immediate).toBe(5);

        expect(arithmetic.immediate).toBe(5);
    });


    it('rejects an invalid SLLI encoding', () => {

        const instruction = encodeIType(
            0x405, 1, 1, 3
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.valid).toBe(false);

        expect(decoded.regWrite).toBe(false);

        expect(decoded.aluOperation).toBeNull();
    });


    it('rejects an invalid right shift encoding', () => {

        const instruction = encodeIType(
            0x025, 1, 5, 3
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.valid).toBe(false);

        expect(decoded.regWrite).toBe(false);

        expect(decoded.aluOperation).toBeNull();
    });


    it('sign extends the SLTIU immediate', () => {

        const instruction = encodeIType(
            -1, 1, 3, 3
        );

        const decoded =
            InstructionDecoder.decode(instruction);

        expect(decoded.immediate).toBe(-1);

        expect(decoded.immediate >>> 0).toBe(
            0xFFFFFFFF
        );
    });


    it('preserves R-type operand selection', () => {

        const decoded =
            InstructionDecoder.decode(0x01468B33);

        expect(decoded.format).toBe('R');

        expect(decoded.mnemonic).toBe('ADD');

        expect(decoded.useImmediate).toBe(false);

        expect(decoded.immediate).toBe(0);

        expect(decoded.valid).toBe(true);
    });


    it('rejects unsupported instruction formats', () => {

        const decoded =
            InstructionDecoder.decode(0x00002083);

        expect(decoded.format).toBeNull();

        expect(decoded.mnemonic).toBeNull();

        expect(decoded.valid).toBe(false);

        expect(decoded.regWrite).toBe(false);
    });

});


});

