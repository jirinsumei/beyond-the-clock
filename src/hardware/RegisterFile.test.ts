
import { describe, it, expect, beforeEach } from 'vitest';
import RegisterFile from './RegisterFile';

describe('RV32I Register File', () => {

    let rf: RegisterFile;

    beforeEach(() => {

        rf = new RegisterFile();
    });

    it('initializes all 32 registers to zero', () => {

        expect(rf.getRegisters()).toEqual(
            Array(32).fill(0)
        );
    });

    it('writes data to a register', () => {

        rf.clock(5, 100, true);

        expect(rf.read(5)).toBe(100);
    });

    it('ignores writes when write enable is disabled', () => {

        rf.clock(5, 100, true);

        rf.clock(5, 200, false);

        expect(rf.read(5)).toBe(100);
    });

    it('protects the zero register', () => {

        rf.clock(0, 500, true);

        expect(rf.read(0)).toBe(0);
    });

    it('supports two independent read ports', () => {

        rf.clock(1, 12, true);
        rf.clock(2, 5, true);

        const output = rf.readPorts(1, 2);

        expect(output.readData1).toBe(12);
        expect(output.readData2).toBe(5);
    });

    it('supports reading the same register on both ports', () => {

        rf.clock(7, 250, true);

        const output = rf.readPorts(7, 7);

        expect(output.readData1).toBe(250);
        expect(output.readData2).toBe(250);
    });

    it('does not modify unrelated registers', () => {

        rf.clock(1, 100, true);
        rf.clock(2, 200, true);

        expect(rf.read(1)).toBe(100);
        expect(rf.read(2)).toBe(200);
        expect(rf.read(3)).toBe(0);
    });

    it('retains data between operations', () => {

        rf.clock(10, 12345, true);

        rf.readPorts(1, 2);

        rf.clock(15, 500, true);

        expect(rf.read(10)).toBe(12345);
    });

    it('overwrites previously stored data', () => {

        rf.clock(8, 100, true);
        rf.clock(8, 200, true);

        expect(rf.read(8)).toBe(200);
    });

    it('supports the highest register address', () => {

        rf.clock(31, 999, true);

        expect(rf.read(31)).toBe(999);
    });

    it('supports the maximum unsigned 32-bit value', () => {

        rf.clock(5, 0xFFFFFFFF, true);

        expect(rf.read(5)).toBe(4294967295);
    });

    it('truncates values exceeding 32 bits', () => {

        rf.clock(5, 0x100000001, true);

        expect(rf.read(5)).toBe(1);
    });

    it('stores negative numbers as two complement bit patterns', () => {

        rf.clock(5, -1, true);

        expect(rf.read(5)).toBe(0xFFFFFFFF);
    });

    it('resets all registers', () => {

        rf.clock(1, 100, true);
        rf.clock(15, 200, true);
        rf.clock(31, 300, true);

        rf.reset();

        expect(rf.getRegisters()).toEqual(
            Array(32).fill(0)
        );
    });

    it('protects internal storage from external modification', () => {

        rf.clock(5, 100, true);

        const snapshot = rf.getRegisters();

        snapshot[5] = 999;
        snapshot[0] = 999;

        expect(rf.read(5)).toBe(100);
        expect(rf.read(0)).toBe(0);
    });

    it('rejects invalid read addresses', () => {

        expect(() => rf.read(-1)).toThrow(RangeError);

        expect(() => rf.read(32)).toThrow(RangeError);

        expect(() => rf.read(1.5)).toThrow(RangeError);
    });

    it('rejects invalid write addresses', () => {

        expect(() =>
            rf.clock(-1, 100, true)
        ).toThrow(RangeError);

        expect(() =>
            rf.clock(32, 100, true)
        ).toThrow(RangeError);
    });
});
