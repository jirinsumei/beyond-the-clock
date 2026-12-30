
import { describe, it, expect } from 'vitest';
import ALU from './ALU';

describe('8-bit ALU', () => {

    it('performs addition', () => {

        const output = ALU.execute(12, 5, 'ADD');

        expect(output.result).toBe(17);
    });

    it('performs subtraction', () => {

        const output = ALU.execute(12, 5, 'SUB');

        expect(output.result).toBe(7);
    });

    it('performs bitwise AND', () => {

        const output = ALU.execute(
            0b11001100,
            0b10101010,
            'AND'
        );

        expect(output.result).toBe(0b10001000);
    });

    it('performs bitwise OR', () => {

        const output = ALU.execute(
            0b11001100,
            0b10101010,
            'OR'
        );

        expect(output.result).toBe(0b11101110);
    });

    it('performs bitwise XOR', () => {

        const output = ALU.execute(
            0b11001100,
            0b10101010,
            'XOR'
        );

        expect(output.result).toBe(0b01100110);
    });

    it('detects a zero result', () => {

        const output = ALU.execute(25, 25, 'SUB');

        expect(output.result).toBe(0);
        expect(output.zero).toBe(true);
    });

    it('detects a negative result', () => {

        const output = ALU.execute(5, 10, 'SUB');

        expect(output.result).toBe(251);
        expect(output.negative).toBe(true);
        expect(output.carry).toBe(false);
    });

    it('detects unsigned carry', () => {

        const output = ALU.execute(255, 1, 'ADD');

        expect(output.result).toBe(0);
        expect(output.carry).toBe(true);
        expect(output.zero).toBe(true);
        expect(output.overflow).toBe(false);
    });

    it('detects signed addition overflow', () => {

        const output = ALU.execute(127, 1, 'ADD');

        expect(output.result).toBe(128);
        expect(output.overflow).toBe(true);
        expect(output.carry).toBe(false);
    });

    it('detects signed subtraction overflow', () => {

        const output = ALU.execute(128, 1, 'SUB');

        expect(output.result).toBe(127);
        expect(output.overflow).toBe(true);
    });

    it('restricts operands to eight bits', () => {

        const output = ALU.execute(256, 5, 'ADD');

        expect(output.result).toBe(5);
    });

});


describe('32-bit ALU', () => {

    it('adds full 32-bit operands', () => {

        const output = ALU.execute(
            13, 677, 'ADD', 32
        );

        expect(output.result).toBe(690);
    });

    it('subtracts full 32-bit operands', () => {

        const output = ALU.execute(
            100000, 30000, 'SUB', 32
        );

        expect(output.result).toBe(70000);
    });

    it('detects unsigned addition carry', () => {

        const output = ALU.execute(
            0xFFFFFFFF, 1, 'ADD', 32
        );

        expect(output.result).toBe(0);
        expect(output.carry).toBe(true);
        expect(output.zero).toBe(true);
        expect(output.overflow).toBe(false);
    });

    it('detects signed addition overflow', () => {

        const output = ALU.execute(
            0x7FFFFFFF, 1, 'ADD', 32
        );

        expect(output.result).toBe(0x80000000);
        expect(output.overflow).toBe(true);
        expect(output.negative).toBe(true);
        expect(output.carry).toBe(false);
    });

    it('detects signed subtraction overflow', () => {

        const output = ALU.execute(
            0x80000000, 1, 'SUB', 32
        );

        expect(output.result).toBe(0x7FFFFFFF);
        expect(output.overflow).toBe(true);
    });

    it('handles unsigned subtraction underflow', () => {

        const output = ALU.execute(
            0, 1, 'SUB', 32
        );

        expect(output.result).toBe(0xFFFFFFFF);
        expect(output.carry).toBe(false);
        expect(output.negative).toBe(true);
    });

    it('performs 32-bit AND', () => {

        const output = ALU.execute(
            0xFFFF0000, 0xFF00FF00, 'AND', 32
        );

        expect(output.result).toBe(0xFF000000);
    });

    it('performs 32-bit OR', () => {

        const output = ALU.execute(
            0xFFFF0000, 0x0000FFFF, 'OR', 32
        );

        expect(output.result).toBe(0xFFFFFFFF);
    });

    it('performs 32-bit XOR', () => {

        const output = ALU.execute(
            0xFFFFFFFF, 0xAAAAAAAA, 'XOR', 32
        );

        expect(output.result).toBe(0x55555555);
    });

    it('performs logical left shift', () => {

        const output = ALU.execute(
            1, 31, 'SLL', 32
        );

        expect(output.result).toBe(0x80000000);
    });

    it('discards bits shifted beyond bit 31', () => {

        const output = ALU.execute(
            0x80000000, 1, 'SLL', 32
        );

        expect(output.result).toBe(0);
    });

    it('performs logical right shift', () => {

        const output = ALU.execute(
            0x80000000, 1, 'SRL', 32
        );

        expect(output.result).toBe(0x40000000);
    });

    it('performs arithmetic right shift', () => {

        const output = ALU.execute(
            0x80000000, 1, 'SRA', 32
        );

        expect(output.result).toBe(0xC0000000);
    });

    it('preserves the sign of negative one', () => {

        const output = ALU.execute(
            0xFFFFFFFF, 10, 'SRA', 32
        );

        expect(output.result).toBe(0xFFFFFFFF);
    });

    it('masks shift amounts to five bits', () => {

        const output = ALU.execute(
            1, 35, 'SLL', 32
        );

        expect(output.result).toBe(8);
    });

    it('handles a zero shift amount', () => {

        const output = ALU.execute(
            0x12345678, 0, 'SLL', 32
        );

        expect(output.result).toBe(0x12345678);
    });

    it('performs signed less-than comparison', () => {

        const output = ALU.execute(
            0xFFFFFFFF, 1, 'SLT', 32
        );

        expect(output.result).toBe(1);
    });

    it('performs unsigned less-than comparison', () => {

        const output = ALU.execute(
            0xFFFFFFFF, 1, 'SLTU', 32
        );

        expect(output.result).toBe(0);
    });

    it('returns zero when comparing equal operands', () => {

        expect(
            ALU.execute(50, 50, 'SLT', 32).result
        ).toBe(0);

        expect(
            ALU.execute(50, 50, 'SLTU', 32).result
        ).toBe(0);
    });

    it('truncates operands exceeding 32 bits', () => {

        const output = ALU.execute(
            0x100000001, 5, 'ADD', 32
        );

        expect(output.result).toBe(6);
    });
});


describe('Extended 8-bit ALU operations', () => {

    it('performs 8-bit logical left shift', () => {

        expect(
            ALU.execute(12, 2, 'SLL', 8).result
        ).toBe(48);
    });

    it('performs 8-bit logical right shift', () => {

        expect(
            ALU.execute(0x80, 1, 'SRL', 8).result
        ).toBe(0x40);
    });

    it('performs 8-bit arithmetic right shift', () => {

        expect(
            ALU.execute(0x80, 1, 'SRA', 8).result
        ).toBe(0xC0);
    });

    it('performs 8-bit signed comparison', () => {

        expect(
            ALU.execute(0xFF, 1, 'SLT', 8).result
        ).toBe(1);
    });

    it('performs 8-bit unsigned comparison', () => {

        expect(
            ALU.execute(0xFF, 1, 'SLTU', 8).result
        ).toBe(0);
    });

    it('masks 8-bit shift amounts to three bits', () => {

        expect(
            ALU.execute(1, 11, 'SLL', 8).result
        ).toBe(8);
    });
});

