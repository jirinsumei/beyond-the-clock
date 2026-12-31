
import {
    describe,
    it,
    expect,
    beforeEach
} from 'vitest';

import InstructionMemory from './InstructionMemory';


describe('Instruction Memory', () => {

    let memory: InstructionMemory;

    const program = [
        0x002081B3,
        0x40218233,
        0x001242B3,
        0x0022F333
    ];


    beforeEach(() => {

        memory = new InstructionMemory(16);
    });


    it('initializes all memory locations to zero', () => {

        expect(memory.getInstructions()).toEqual(
            Array(16).fill(0)
        );
    });


    it('uses a default capacity of 256 words', () => {

        const defaultMemory = new InstructionMemory();

        expect(defaultMemory.getCapacity()).toBe(256);
    });


    it('supports a custom memory capacity', () => {

        expect(memory.getCapacity()).toBe(16);
    });


    it('uses a default base address of zero', () => {

        expect(memory.getBaseAddress()).toBe(0);
    });


    it('supports a custom base address', () => {

        const customMemory =
            new InstructionMemory(16, 0x1000);

        expect(
            customMemory.getBaseAddress()
        ).toBe(0x1000);
    });


    it('loads a program into memory', () => {

        memory.loadProgram(program);

        expect(memory.read(0)).toBe(program[0]);
        expect(memory.read(4)).toBe(program[1]);
        expect(memory.read(8)).toBe(program[2]);
        expect(memory.read(12)).toBe(program[3]);
    });


    it('loads a program at a custom start address', () => {

        memory.loadProgram(program, 0x10);

        expect(memory.read(0x10)).toBe(program[0]);
        expect(memory.read(0x14)).toBe(program[1]);
        expect(memory.read(0x18)).toBe(program[2]);
        expect(memory.read(0x1C)).toBe(program[3]);
    });


    it('preserves unrelated memory locations', () => {

        memory.loadProgram(program, 0x10);

        expect(memory.read(0)).toBe(0);
        expect(memory.read(4)).toBe(0);
        expect(memory.read(0x20)).toBe(0);
    });


    it('translates addresses relative to the base', () => {

        const customMemory =
            new InstructionMemory(16, 0x1000);

        customMemory.loadProgram(program);

        expect(
            customMemory.read(0x1000)
        ).toBe(program[0]);

        expect(
            customMemory.read(0x1004)
        ).toBe(program[1]);
    });


    it('supports repeated reads without changing memory', () => {

        memory.loadProgram(program);

        expect(memory.read(0)).toBe(program[0]);
        expect(memory.read(0)).toBe(program[0]);
        expect(memory.read(0)).toBe(program[0]);
    });


    it('supports the last valid memory address', () => {

        memory.loadProgram(
            [0xFFFFFFFF],
            0x3C
        );

        expect(memory.read(0x3C)).toBe(0xFFFFFFFF);
    });


    it('rejects misaligned read addresses', () => {

        expect(
            () => memory.read(2)
        ).toThrow(RangeError);
    });


    it('rejects misaligned program start addresses', () => {

        expect(
            () => memory.loadProgram(program, 6)
        ).toThrow(RangeError);
    });


    it('rejects addresses beyond memory capacity', () => {

        expect(
            () => memory.read(0x40)
        ).toThrow(RangeError);
    });


    it('rejects addresses below the base address', () => {

        const customMemory =
            new InstructionMemory(16, 0x1000);

        expect(
            () => customMemory.read(0x0FFC)
        ).toThrow(RangeError);
    });


    it('rejects negative addresses', () => {

        expect(
            () => memory.read(-4)
        ).toThrow(RangeError);
    });


    it('rejects addresses exceeding 32 bits', () => {

        expect(
            () => memory.read(0x100000000)
        ).toThrow(RangeError);
    });


    it('rejects fractional addresses', () => {

        expect(
            () => memory.read(4.5)
        ).toThrow(RangeError);
    });


    it('rejects programs exceeding memory capacity', () => {

        const oversizedProgram = Array(17).fill(0);

        expect(
            () => memory.loadProgram(oversizedProgram)
        ).toThrow(RangeError);
    });


    it('prevents partial writes when a program does not fit', () => {

        expect(
            () => memory.loadProgram(program, 0x38)
        ).toThrow(RangeError);

        expect(memory.getInstructions()).toEqual(
            Array(16).fill(0)
        );
    });


    it('truncates instructions to 32 bits', () => {

        memory.loadProgram([0x100000001]);

        expect(memory.read(0)).toBe(1);
    });


    it('stores negative values as unsigned 32-bit words', () => {

        memory.loadProgram([-1]);

        expect(memory.read(0)).toBe(0xFFFFFFFF);
    });


    it('clears all memory locations', () => {

        memory.loadProgram(program);

        memory.clear();

        expect(memory.getInstructions()).toEqual(
            Array(16).fill(0)
        );
    });


    it('returns an independent memory snapshot', () => {

        memory.loadProgram(program);

        const snapshot = memory.getInstructions();

        snapshot[0] = 0xFFFFFFFF;

        expect(memory.read(0)).toBe(program[0]);
    });


    it('copies instructions from the supplied program', () => {

        const instructions = [0x002081B3];

        memory.loadProgram(instructions);

        instructions[0] = 0xFFFFFFFF;

        expect(memory.read(0)).toBe(0x002081B3);
    });


    it('rejects invalid memory capacities', () => {

        expect(
            () => new InstructionMemory(0)
        ).toThrow(RangeError);

        expect(
            () => new InstructionMemory(-1)
        ).toThrow(RangeError);

        expect(
            () => new InstructionMemory(2.5)
        ).toThrow(RangeError);
    });


    it('rejects invalid base addresses', () => {

        expect(
            () => new InstructionMemory(16, 2)
        ).toThrow(RangeError);

        expect(
            () => new InstructionMemory(16, -4)
        ).toThrow(RangeError);

        expect(
            () => new InstructionMemory(16, 0x100000000)
        ).toThrow(RangeError);
    });


    it('rejects memory regions exceeding the address space', () => {

        expect(
            () => new InstructionMemory(2, 0xFFFFFFFC)
        ).toThrow(RangeError);
    });


    it('supports memory at the highest aligned address', () => {

        const boundaryMemory =
            new InstructionMemory(1, 0xFFFFFFFC);

        boundaryMemory.loadProgram([0x002081B3]);

        expect(
            boundaryMemory.read(0xFFFFFFFC)
        ).toBe(0x002081B3);
    });

});

