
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
