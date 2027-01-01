
import {
    describe,
    it,
    expect,
    beforeEach
} from 'vitest';

import Processor from './Processor';


describe('Processor', () => {

    let processor: Processor;

    beforeEach(() => {

        processor = new Processor();
    });


    // Encode an RV32I register-register instruction.

    function encodeRType(
        funct7: number,
        rs2: number,
        rs1: number,
        funct3: number,
        rd: number
    ): number {

        return (

            (funct7 << 25) |
            (rs2 << 20) |
            (rs1 << 15) |
            (funct3 << 12) |
            (rd << 7) |
            0x33

        ) >>> 0;
    }


    it('initializes the PC to zero', () => {

        expect(processor.getPC()).toBe(0);
    });


    it('initializes the cycle count to zero', () => {

        expect(processor.getCycle()).toBe(0);
    });


    it('initializes all registers to zero', () => {

        expect(processor.getRegisters()).toEqual(
            Array(32).fill(0)
        );
    });


    it('supports manual register initialization', () => {

        processor.initializeRegister(13, 13);

        expect(processor.readRegister(13)).toBe(13);
    });


    it('prevents initialization of x0', () => {

        processor.initializeRegister(0, 100);

        expect(processor.readRegister(0)).toBe(0);
    });


    it('fetches and decodes a machine instruction', () => {

        processor.loadProgram([0x01468B33]);

        const state = processor.evaluate();

        expect(state.pc).toBe(0);

        expect(state.instruction).toBe(0x01468B33);

        expect(state.decoded.aluOperation).toBe('ADD');

        expect(state.decoded.rs1).toBe(13);

        expect(state.decoded.rs2).toBe(20);

        expect(state.decoded.rd).toBe(22);
    });


    it('reads the correct register operands', () => {

        processor.loadProgram([0x01468B33]);

        processor.initializeRegister(13, 13);
        processor.initializeRegister(20, 677);

        const state = processor.evaluate();

        expect(state.operandA).toBe(13);

        expect(state.operandB).toBe(677);
    });


    it('evaluates without modifying processor state', () => {

        processor.loadProgram([0x01468B33]);

        processor.initializeRegister(13, 13);
        processor.initializeRegister(20, 677);

        const state = processor.evaluate();

        expect(state.aluResult?.result).toBe(690);

        expect(state.nextPC).toBe(4);

        expect(state.writeEnable).toBe(true);

        expect(processor.readRegister(22)).toBe(0);

        expect(processor.getPC()).toBe(0);

        expect(processor.getCycle()).toBe(0);
    });


    it('writes the ALU result on a clock edge', () => {

        processor.loadProgram([0x01468B33]);

        processor.initializeRegister(13, 13);
        processor.initializeRegister(20, 677);

        processor.clock();

        expect(processor.readRegister(22)).toBe(690);

        expect(processor.getPC()).toBe(4);

        expect(processor.getCycle()).toBe(1);
    });


    // Verify all ten supported R-type operations.

    const operations = [

        {
            name: 'ADD',
            funct7: 0,
            funct3: 0,
            a: 13,
            b: 677,
            expected: 690
        },

        {
            name: 'SUB',
            funct7: 0x20,
            funct3: 0,
            a: 100,
            b: 30,
            expected: 70
        },

        {
            name: 'AND',
            funct7: 0,
            funct3: 7,
            a: 0xCC,
            b: 0xAA,
            expected: 0x88
        },

        {
            name: 'OR',
            funct7: 0,
            funct3: 6,
            a: 0xCC,
            b: 0xAA,
            expected: 0xEE
        },

        {
            name: 'XOR',
            funct7: 0,
            funct3: 4,
            a: 0xCC,
            b: 0xAA,
            expected: 0x66
        },

        {
            name: 'SLL',
            funct7: 0,
            funct3: 1,
            a: 1,
            b: 31,
            expected: 0x80000000
        },

        {
            name: 'SRL',
            funct7: 0,
            funct3: 5,
            a: 0x80000000,
            b: 1,
            expected: 0x40000000
        },

        {
            name: 'SRA',
            funct7: 0x20,
            funct3: 5,
            a: 0x80000000,
            b: 1,
            expected: 0xC0000000
        },

        {
            name: 'SLT',
            funct7: 0,
            funct3: 2,
            a: 0xFFFFFFFF,
            b: 1,
            expected: 1
        },

        {
            name: 'SLTU',
            funct7: 0,
            funct3: 3,
            a: 0xFFFFFFFF,
            b: 1,
            expected: 0
        }
    ];


    it.each(operations)(
        'executes $name correctly',
        ({ funct7, funct3, a, b, expected }) => {

            const instruction = encodeRType(
                funct7,
                2,
                1,
                funct3,
                3
            );

            processor.loadProgram([instruction]);

            processor.initializeRegister(1, a);

            processor.initializeRegister(2, b);

            processor.clock();

            expect(
                processor.readRegister(3)
            ).toBe(expected);

            expect(processor.getPC()).toBe(4);

            expect(processor.getCycle()).toBe(1);
        }
    );


    it('executes dependent instructions correctly', () => {

        processor.loadProgram([

            0x002081B3, // add x3, x1, x2

            0x40218233, // sub x4, x3, x2

            0x001242B3  // xor x5, x4, x1
        ]);

        processor.initializeRegister(1, 13);

        processor.initializeRegister(2, 677);


        processor.clock();

        expect(processor.readRegister(3)).toBe(690);


        processor.clock();

        expect(processor.readRegister(4)).toBe(13);


        processor.clock();

        expect(processor.readRegister(5)).toBe(0);

        expect(processor.getPC()).toBe(12);

        expect(processor.getCycle()).toBe(3);
    });


    it('supports using the destination as a source', () => {

        // add x1, x1, x2

        const instruction = encodeRType(
            0, 2, 1, 0, 1
        );

        processor.loadProgram([instruction]);

        processor.initializeRegister(1, 10);

        processor.initializeRegister(2, 20);

        processor.clock();

        expect(processor.readRegister(1)).toBe(30);
    });


    it('ignores writes to x0 during execution', () => {

        // add x0, x1, x2

        const instruction = encodeRType(
            0, 2, 1, 0, 0
        );

        processor.loadProgram([instruction]);

        processor.initializeRegister(1, 10);

        processor.initializeRegister(2, 20);

        processor.clock();

        expect(processor.readRegister(0)).toBe(0);

        expect(processor.getPC()).toBe(4);
    });


    it('preserves unrelated registers', () => {

        processor.loadProgram([0x01468B33]);

        processor.initializeRegister(13, 13);

        processor.initializeRegister(20, 677);

        processor.initializeRegister(31, 12345);

        processor.clock();

        expect(processor.readRegister(13)).toBe(13);

        expect(processor.readRegister(20)).toBe(677);

        expect(processor.readRegister(31)).toBe(12345);
    });


    it('supports 32-bit arithmetic wraparound', () => {

        processor.loadProgram([0x002081B3]);

        processor.initializeRegister(1, 0xFFFFFFFF);

        processor.initializeRegister(2, 1);

        processor.clock();

        expect(processor.readRegister(3)).toBe(0);
    });


    it('rejects unsupported instructions', () => {

        processor.loadProgram([0xFFFFFFFF]);

        expect(
            () => processor.clock()
        ).toThrow('Unsupported instruction');
    });


    it('preserves state after an unsupported instruction', () => {

        processor.loadProgram([0xFFFFFFFF]);

        processor.initializeRegister(1, 100);

        const before = processor.getRegisters();

        expect(
            () => processor.clock()
        ).toThrow();

        expect(processor.getRegisters()).toEqual(before);

        expect(processor.getPC()).toBe(0);

        expect(processor.getCycle()).toBe(0);
    });


    it('disables writeback for unsupported instructions', () => {

        processor.loadProgram([0xFFFFFFFF]);

        const state = processor.evaluate();

        expect(state.decoded.valid).toBe(false);

        expect(state.aluResult).toBeNull();

        expect(state.writeEnable).toBe(false);

        expect(state.nextPC).toBe(0);
    });


    it('rejects instruction fetch outside memory', () => {

        const smallProcessor = new Processor(1);

        smallProcessor.loadProgram([0x002081B3]);

        smallProcessor.clock();

        expect(
            () => smallProcessor.clock()
        ).toThrow(RangeError);

        expect(smallProcessor.getPC()).toBe(4);

        expect(smallProcessor.getCycle()).toBe(1);
    });


    it('resets the PC, registers and cycle count', () => {

        processor.loadProgram([0x01468B33]);

        processor.initializeRegister(13, 13);

        processor.initializeRegister(20, 677);

        processor.clock();

        processor.reset();

        expect(processor.getPC()).toBe(0);

        expect(processor.getCycle()).toBe(0);

        expect(processor.getRegisters()).toEqual(
            Array(32).fill(0)
        );
    });


    it('preserves instruction memory after reset', () => {

        processor.loadProgram([0x01468B33]);

        processor.clock();

        processor.reset();

        expect(
            processor.evaluate().instruction
        ).toBe(0x01468B33);
    });


    it('supports a nonzero reset address', () => {

        const customProcessor =
            new Processor(256, 0x1000);

        customProcessor.loadProgram([0x002081B3]);

        expect(customProcessor.getPC()).toBe(0x1000);

        customProcessor.clock();

        expect(customProcessor.getPC()).toBe(0x1004);

        customProcessor.reset();

        expect(customProcessor.getPC()).toBe(0x1000);
    });


    it('returns the execution state before the clock update', () => {

        processor.loadProgram([0x002081B3]);

        processor.initializeRegister(1, 10);

        processor.initializeRegister(2, 20);

        const executed = processor.clock();

        expect(executed.pc).toBe(0);

        expect(executed.nextPC).toBe(4);

        expect(executed.aluResult?.result).toBe(30);

        expect(processor.getPC()).toBe(4);

        expect(processor.readRegister(3)).toBe(30);
    });


describe('I-type processor execution', () => {

    let processor: Processor;

    beforeEach(() => {

        processor = new Processor();
    });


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


    const operations = [

        {
            name: 'ADDI',
            funct3: 0,
            immediate: 13,
            a: 20,
            expected: 33
        },

        {
            name: 'SLLI',
            funct3: 1,
            immediate: 5,
            a: 3,
            expected: 96
        },

        {
            name: 'SLTI',
            funct3: 2,
            immediate: -1,
            a: 0xFFFFFFFE,
            expected: 1
        },

        {
            name: 'SLTIU',
            funct3: 3,
            immediate: -1,
            a: 10,
            expected: 1
        },

        {
            name: 'XORI',
            funct3: 4,
            immediate: -1,
            a: 0x12345678,
            expected: 0xEDCBA987
        },

        {
            name: 'SRLI',
            funct3: 5,
            immediate: 1,
            a: 0x80000000,
            expected: 0x40000000
        },

        {
            name: 'SRAI',
            funct3: 5,
            immediate: 0x401,
            a: 0x80000000,
            expected: 0xC0000000
        },

        {
            name: 'ORI',
            funct3: 6,
            immediate: 0x0F,
            a: 0xF0,
            expected: 0xFF
        },

        {
            name: 'ANDI',
            funct3: 7,
            immediate: 0x0F,
            a: 0xAB,
            expected: 0x0B
        }
    ];


    it.each(operations)(

        'executes $name correctly',

        ({ funct3, immediate, a, expected }) => {

            processor.loadProgram([

                encodeIType(
                    immediate,
                    1,
                    funct3,
                    3
                )
            ]);

            processor.initializeRegister(1, a);

            processor.clock();

            expect(
                processor.readRegister(3)
            ).toBe(expected);

            expect(processor.getPC()).toBe(4);

            expect(processor.getCycle()).toBe(1);
        }
    );


    it('initializes a register using ADDI and x0', () => {

        // addi x1, x0, 13

        processor.loadProgram([0x00D00093]);

        processor.clock();

        expect(processor.readRegister(1)).toBe(13);

        expect(processor.readRegister(0)).toBe(0);
    });


    it('selects the immediate instead of RS2 data', () => {

        // addi x3, x1, 5

        processor.loadProgram([

            encodeIType(5, 1, 0, 3)
        ]);

        processor.initializeRegister(1, 10);

        processor.initializeRegister(5, 999);

        const state = processor.evaluate();

        expect(state.decoded.useImmediate).toBe(true);

        expect(state.operandA).toBe(10);

        expect(state.operandB).toBe(5);

        expect(state.aluResult?.result).toBe(15);

        processor.clock();

        expect(processor.readRegister(3)).toBe(15);
    });


    it('preserves register operand selection for R-type', () => {

        // add x3, x1, x2

        processor.loadProgram([0x002081B3]);

        processor.initializeRegister(1, 10);

        processor.initializeRegister(2, 20);

        const state = processor.evaluate();

        expect(state.decoded.useImmediate).toBe(false);

        expect(state.operandB).toBe(20);

        expect(state.aluResult?.result).toBe(30);
    });


    it('supports negative ADDI immediates', () => {

        processor.loadProgram([

            encodeIType(-5, 1, 0, 3)
        ]);

        processor.initializeRegister(1, 20);

        const state = processor.evaluate();

        expect(state.operandB).toBe(0xFFFFFFFB);

        processor.clock();

        expect(processor.readRegister(3)).toBe(15);
    });


    it('supports the minimum signed immediate', () => {

        processor.loadProgram([

            encodeIType(-2048, 0, 0, 1)
        ]);

        processor.clock();

        expect(
            processor.readRegister(1)
        ).toBe(0xFFFFF800);
    });


    it('supports the maximum signed immediate', () => {

        processor.loadProgram([

            encodeIType(2047, 0, 0, 1)
        ]);

        processor.clock();

        expect(
            processor.readRegister(1)
        ).toBe(2047);
    });


    it('supports immediate arithmetic wraparound', () => {

        processor.loadProgram([

            encodeIType(1, 1, 0, 3)
        ]);

        processor.initializeRegister(
            1, 0xFFFFFFFF
        );

        processor.clock();

        expect(processor.readRegister(3)).toBe(0);
    });


    it('ignores immediate instruction writes to x0', () => {

        processor.loadProgram([

            encodeIType(100, 0, 0, 0)
        ]);

        processor.clock();

        expect(processor.readRegister(0)).toBe(0);

        expect(processor.getPC()).toBe(4);
    });


    it('supports the destination as the source register', () => {

        // addi x1, x1, 5

        processor.loadProgram([

            encodeIType(5, 1, 0, 1)
        ]);

        processor.initializeRegister(1, 10);

        processor.clock();

        expect(processor.readRegister(1)).toBe(15);
    });


    it('evaluates an immediate without committing state', () => {

        processor.loadProgram([0x00D00093]);

        const state = processor.evaluate();

        expect(state.aluResult?.result).toBe(13);

        expect(processor.readRegister(1)).toBe(0);

        expect(processor.getPC()).toBe(0);

        expect(processor.getCycle()).toBe(0);
    });


    it('rejects invalid shift-immediate instructions', () => {

        processor.loadProgram([

            encodeIType(0x405, 1, 1, 3)
        ]);

        processor.initializeRegister(1, 100);

        const before = processor.getRegisters();

        expect(
            () => processor.clock()
        ).toThrow('Unsupported instruction');

        expect(processor.getRegisters()).toEqual(before);

        expect(processor.getPC()).toBe(0);

        expect(processor.getCycle()).toBe(0);
    });


    it('executes a self-initializing mixed program', () => {

        processor.loadProgram([

            0x00D00093, // addi x1, x0, 13

            0x2A500113, // addi x2, x0, 677

            0x002081B3, // add x3, x1, x2

            0xFA618213, // addi x4, x3, -90

            0x00221293  // slli x5, x4, 2
        ]);


        processor.clock();

        expect(processor.readRegister(1)).toBe(13);


        processor.clock();

        expect(processor.readRegister(2)).toBe(677);


        processor.clock();

        expect(processor.readRegister(3)).toBe(690);


        processor.clock();

        expect(processor.readRegister(4)).toBe(600);


        processor.clock();

        expect(processor.readRegister(5)).toBe(2400);


        expect(processor.getPC()).toBe(20);

        expect(processor.getCycle()).toBe(5);
    });

});


});
