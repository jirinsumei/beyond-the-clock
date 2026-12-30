
import { describe, it, expect, beforeEach } from 'vitest';

import ProgramCounter from './ProgramCounter';


describe('Program Counter', () => {

    let pc: ProgramCounter;

    beforeEach(() => {

        pc = new ProgramCounter();
    });


    it('initializes to address zero', () => {

        expect(pc.read()).toBe(0);
    });


    it('supports a custom reset address', () => {

        const customPC = new ProgramCounter(0x1000);

        expect(customPC.read()).toBe(0x1000);
    });


    it('increments by four on a clock edge', () => {

        pc.clock();

        expect(pc.read()).toBe(4);
    });


    it('increments across multiple clock cycles', () => {

        pc.clock();
        pc.clock();
        pc.clock();

        expect(pc.read()).toBe(12);
    });


    it('holds its value when disabled', () => {

        pc.clock();

        pc.clock(false);

        expect(pc.read()).toBe(4);
    });


    it('resumes incrementing when enabled', () => {

        pc.clock();

        pc.clock(false);

        pc.clock(true);

        expect(pc.read()).toBe(8);
    });


    it('loads a jump target on a clock edge', () => {

        pc.clock(true, true, 0x100);

        expect(pc.read()).toBe(0x100);
    });


    it('supports backward jumps', () => {

        pc.clock(true, true, 0x100);

        pc.clock(true, true, 0x20);

        expect(pc.read()).toBe(0x20);
    });


    it('increments normally after a jump', () => {

        pc.clock(true, true, 0x100);

        pc.clock();

        expect(pc.read()).toBe(0x104);
    });


    it('prioritizes disabled enable over jump', () => {

        pc.clock();

        pc.clock(false, true, 0x100);

        expect(pc.read()).toBe(4);
    });


    it('calculates the next address without modifying state', () => {

        expect(pc.nextAddress()).toBe(4);

        expect(pc.read()).toBe(0);
    });


    it('calculates a jump target without modifying state', () => {

        expect(
            pc.nextAddress(true, true, 0x100)
        ).toBe(0x100);

        expect(pc.read()).toBe(0);
    });


    it('returns the current address when disabled', () => {

        pc.clock();

        expect(
            pc.nextAddress(false)
        ).toBe(4);

        expect(pc.read()).toBe(4);
    });


    it('resets to address zero', () => {

        pc.clock();
        pc.clock();

        pc.reset();

        expect(pc.read()).toBe(0);
    });


    it('resets to a custom reset address', () => {

        const customPC = new ProgramCounter(0x1000);

        customPC.clock();
        customPC.clock();

        customPC.reset();

        expect(customPC.read()).toBe(0x1000);
    });


    it('rejects a misaligned reset address', () => {

        expect(
            () => new ProgramCounter(6)
        ).toThrow(RangeError);
    });


    it('rejects a misaligned jump target', () => {

        expect(
            () => pc.clock(true, true, 6)
        ).toThrow(RangeError);

        expect(pc.read()).toBe(0);
    });


    it('rejects negative addresses', () => {

        expect(
            () => new ProgramCounter(-4)
        ).toThrow(RangeError);
    });


    it('rejects addresses exceeding 32 bits', () => {

        expect(
            () => new ProgramCounter(0x100000000)
        ).toThrow(RangeError);
    });


    it('rejects fractional addresses', () => {

        expect(
            () => new ProgramCounter(4.5)
        ).toThrow(RangeError);
    });


    it('wraps around at the 32-bit boundary', () => {

        const boundaryPC =
            new ProgramCounter(0xFFFFFFFC);

        boundaryPC.clock();

        expect(boundaryPC.read()).toBe(0);
    });

});
