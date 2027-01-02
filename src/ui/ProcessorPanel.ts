
import Phaser from 'phaser';

import Processor from '../hardware/Processor';

import InstructionFormatter from '../utils/InstructionFormatter';

import type {
    ExecutionState
} from '../hardware/Processor';


export default class ProcessorPanel {

    private scene: Phaser.Scene;

    private container: Phaser.GameObjects.Container;

    private processor = new Processor();

    private readonly exampleProgram = [

        0x002081B3, // add x3, x1, x2
        0x40218233, // sub x4, x3, x2
        0x001242B3, // xor x5, x4, x1
        0x0022F333, // and x6, x5, x2
        0x003363B3, // or  x7, x6, x3
        0x00139433, // sll x8, x7, x1
        0x002454B3, // srl x9, x8, x2
        0x00148533  // add x10, x9, x1
    ];

    private registerCells:
        Phaser.GameObjects.Text[] = [];

    private history: string[] = [];

    private halted = false;

    private pcDisplay!: Phaser.GameObjects.Text;

    private instructionDisplay!: Phaser.GameObjects.Text;

    private assemblyDisplay!: Phaser.GameObjects.Text;

    private operandDisplay!: Phaser.GameObjects.Text;

    private aluDisplay!: Phaser.GameObjects.Text;

    private resultDisplay!: Phaser.GameObjects.Text;

    private controlDisplay!: Phaser.GameObjects.Text;

    private cycleDisplay!: Phaser.GameObjects.Text;

    private historyDisplay!: Phaser.GameObjects.Text;

    private statusDisplay!: Phaser.GameObjects.Text;

    private clockButton!: Phaser.GameObjects.Text;

    private datapath!: Phaser.GameObjects.Graphics;


    constructor(scene: Phaser.Scene) {

        this.scene = scene;

        this.container = scene.add.container(
            480, 320
        );

        this.container.setDepth(200);

        this.createBackground();
        this.createHeader();
        this.createDatapath();
        this.createRegisterGrid();
        this.createControls();
        this.createHistory();
        this.createFooter();

        this.loadExampleProgram();

        this.container.setVisible(false);
    }


    private createText(
        x: number,
        y: number,
        content: string,
        size: number = 14,
        color: string = '#c3dce4'
    ): Phaser.GameObjects.Text {

        const text = this.scene.add.text(
            x, y, content,
            {
                fontFamily: 'monospace',
                fontSize: `${size}px`,
                color
            }
        );

        this.container.add(text);

        return text;
    }


    private createButton(
        x: number,
        y: number,
        content: string,
        callback: () => void
    ): Phaser.GameObjects.Text {

        const button = this.createText(
            x, y, content
        );

        button.setPadding(8, 5);

        button.setBackgroundColor('#172631');

        button.setInteractive({
            useHandCursor: true
        });

        button.on('pointerdown', callback);

        return button;
    }


    private createBackground(): void {

        const overlay = this.scene.add.rectangle(
            0, 0, 960, 640,
            0x000000, 0.85
        );

        overlay.setInteractive();

        const background = this.scene.add.rectangle(
            0, 0, 880, 600,
            0x0b1822
        );

        background.setStrokeStyle(
            2, 0x64ffda
        );

        this.container.add([
            overlay,
            background
        ]);
    }


    private createHeader(): void {

        this.createText(
            -410, -280,
            'CPU EXECUTION TERMINAL',
            24, '#64ffda'
        );

        this.createText(
            -410, -248,
            'RV32I // SINGLE-CYCLE DATAPATH',
            13, '#8299ad'
        );

        this.cycleDisplay = this.createText(
            280, -275,
            'CLK: 0',
            18, '#64ffda'
        );
    }


    private createDatapath(): void {

        this.datapath = this.scene.add.graphics();

        this.container.add(this.datapath);


        // Program counter.

        this.createText(
            -398, -210,
            'PROGRAM COUNTER',
            12, '#82b9ff'
        );

        this.pcDisplay = this.createText(
            -398, -187,
            '',
            17, '#82b9ff'
        );


        // Instruction memory.

        this.createText(
            -118, -210,
            'INSTRUCTION MEMORY',
            12, '#64ffda'
        );

        this.instructionDisplay = this.createText(
            -118, -187,
            '',
            17, '#64ffda'
        );


        // Instruction decoder.

        this.createText(
            162, -210,
            'INSTRUCTION DECODER',
            12, '#b99cff'
        );

        this.assemblyDisplay = this.createText(
            162, -187,
            '',
            15, '#b99cff'
        );


        // Register operands.

        this.createText(
            -398, -120,
            'ALU OPERANDS',
            12, '#82b9ff'
        );

        this.operandDisplay = this.createText(
            -398, -98,
            '',
            13, '#c3dce4'
        );


        // ALU.

        this.aluDisplay = this.createText(
            -118, -120,
            '',
            13, '#ffca76'
        );

        this.resultDisplay = this.createText(
            -118, -98,
            '',
            15, '#ffca76'
        );


        // Writeback control.

        this.createText(
            162, -120,
            'WRITEBACK CONTROL',
            12, '#64ffda'
        );

        this.controlDisplay = this.createText(
            162, -98,
            '',
            13, '#c3dce4'
        );
    }


    private drawDatapath(valid: boolean): void {

        const g = this.datapath;

        g.clear();

        const blocks = [

            { x: -410, y: -220, c: 0x82b9ff },
            { x: -130, y: -220, c: 0x64ffda },
            { x: 150, y: -220, c: 0xb99cff },

            { x: -410, y: -130, c: 0x82b9ff },
            { x: -130, y: -130, c: 0xffca76 },
            { x: 150, y: -130, c: 0x64ffda }
        ];

        blocks.forEach(block => {

            g.lineStyle(2, block.c);

            g.strokeRoundedRect(
                block.x,
                block.y,
                250,
                65,
                4
            );
        });


        g.lineStyle(
            2,
            valid ? 0x64ffda : 0x34515b
        );

        g.beginPath();


        // PC -> instruction memory.

        g.moveTo(-160, -187);
        g.lineTo(-130, -187);


        // Instruction memory -> decoder.

        g.moveTo(120, -187);
        g.lineTo(150, -187);


        // Decoder -> register file.

        g.moveTo(275, -155);
        g.lineTo(275, -143);
        g.lineTo(-285, -143);
        g.lineTo(-285, -130);


        // Decoder -> ALU control.

        g.moveTo(-5, -143);
        g.lineTo(-5, -130);


        // Register operands -> ALU.

        g.moveTo(-160, -98);
        g.lineTo(-130, -98);


        // ALU -> writeback.

        g.moveTo(120, -98);
        g.lineTo(150, -98);


        g.strokePath();
    }


    private createRegisterGrid(): void {

        this.createText(
            -410, -50,
            'REGISTER FILE // ARCHITECTURAL STATE',
            13, '#82b9ff'
        );

        this.createText(
            180, -50,
            'BLUE: SOURCE | AMBER: RD',
            12, '#8299ad'
        );


        for (let i = 0; i < 32; i++) {

            const column = i % 8;

            const row = Math.floor(i / 8);

            const x = -410 + column * 103;

            const y = -25 + row * 43;

            const cell = this.createText(
                x, y,
                '',
                12
            );

            cell.setFixedSize(96, 38);

            cell.setPadding(5, 3);

            cell.setBackgroundColor('#172631');

            this.registerCells.push(cell);
        }
    }


    private createControls(): void {

        this.clockButton = this.createButton(
            -410, 155,
            'PULSE CLOCK',
            () => this.pulseClock()
        );


        this.createButton(
            -245, 155,
            'LOAD PROGRAM',
            () => this.loadExampleProgram()
        );


        this.createButton(
            -65, 155,
            'RESET CPU',
            () => this.resetCPU()
        );
    }


    private createHistory(): void {

        this.createText(
            -410, 193,
            'LAST EXECUTED INSTRUCTIONS',
            12, '#8299ad'
        );

        this.historyDisplay = this.createText(
            -410, 211,
            '',
            12, '#64ffda'
        );
    }


    private createFooter(): void {

        this.statusDisplay = this.createText(
            -410, 270,
            '',
            12, '#64ffda'
        );

        this.createText(
            240, 270,
            '[ E / ESC ] CLOSE',
            13, '#8299ad'
        );
    }


    private loadExampleProgram(): void {

        this.processor = new Processor();

        this.processor.loadProgram(
            this.exampleProgram
        );


        // Simulator initialization.

        this.processor.initializeRegister(1, 13);

        this.processor.initializeRegister(2, 677);

        this.history = [];

        this.halted = false;

        this.refresh();
    }


    private resetCPU(): void {

        this.processor.reset();

        this.history = [];

        this.halted = false;

        this.refresh();
    }


    private pulseClock(): void {

        if (this.halted) return;


        try {

            const executed = this.processor.clock();

            const rd = executed.decoded.rd;

            const result =
                executed.aluResult?.result ?? 0;

            const writeback = rd === 0

                ? 'x0 write ignored'

                : `x${rd} = ${this.toHex(result)}`;


            this.history.push(

                `${this.toHex(executed.pc)}  ` +

                `${this.toAssembly(executed)}  ->  ` +

                writeback
            );


            // Keep only the latest three entries.

            if (this.history.length > 3) {

                this.history.shift();
            }


            this.refresh();


            // Visual clock pulse feedback.

            this.scene.tweens.killTweensOf(
                this.clockButton
            );

            this.clockButton.setAlpha(0.4);

            this.scene.tweens.add({

                targets: this.clockButton,

                alpha: 1,

                duration: 180
            });

        } catch (error) {

            this.halted = true;

            this.statusDisplay.setText(

                error instanceof Error

                    ? error.message

                    : 'Processor execution halted'
            );

            this.statusDisplay.setColor('#ffca76');

            this.clockButton.setColor('#52636c');
        }
    }


    private toHex(value: number): string {

        return '0x' + (value >>> 0)
            .toString(16)
            .toUpperCase()
            .padStart(8, '0');
    }


    private toAssembly(
        state: ExecutionState
    ): string {

        return InstructionFormatter.toAssembly(
            state.decoded
        );
    }


    private refreshRegisters(
        state: ExecutionState | null
    ): void {

        const registers =
            this.processor.getRegisters();

        this.registerCells.forEach((cell, i) => {

            const value = registers[i]!;

            const valid = state?.decoded.valid;

            const destination =

                valid &&

                state?.decoded.rd === i;

            const source =

                valid && (

                    state?.decoded.rs1 === i ||

                    (
                        !state?.decoded.useImmediate &&
                        state?.decoded.rs2 === i
                    )
                );


            cell.setText(

                `x${i}\n` +

                this.toHex(value).slice(2)
            );


            if (destination) {

                cell.setColor('#ffca76');

                cell.setBackgroundColor('#463b24');

            } else if (source) {

                cell.setColor('#82b9ff');

                cell.setBackgroundColor('#193849');

            } else {

                cell.setColor('#c3dce4');

                cell.setBackgroundColor('#172631');
            }
        });
    }


    private refresh(): void {

        this.cycleDisplay.setText(

            `CLK: ${this.processor.getCycle()}`
        );

        this.pcDisplay.setText(

            this.toHex(this.processor.getPC())
        );

        this.historyDisplay.setText(

            this.history.length > 0

                ? this.history.slice().reverse().join('\n')

                : 'Waiting for first clock edge...'
        );


        let state: ExecutionState;

        try {

            state = this.processor.evaluate();

        } catch {

            this.halted = true;

            this.instructionDisplay.setText('FETCH ERROR');

            this.assemblyDisplay.setText('UNAVAILABLE');

            this.operandDisplay.setText('--');

            this.aluDisplay.setText('ALU: --');

            this.resultDisplay.setText('--');

            this.controlDisplay.setText('REG WRITE: 0');

            this.refreshRegisters(null);

            this.drawDatapath(false);

            this.clockButton.setColor('#52636c');

            this.statusDisplay.setText(
                'HALTED // Instruction fetch outside memory'
            );

            this.statusDisplay.setColor('#ffca76');

            return;
        }


        const decoded = state.decoded;

        this.instructionDisplay.setText(

            this.toHex(state.instruction)
        );

        this.assemblyDisplay.setText(

            this.toAssembly(state)
        );

        this.operandDisplay.setText(

            decoded.valid

                ? `A: ${this.toHex(state.operandA)}\n` +

                `B: ${this.toHex(state.operandB)} ` +

                `${decoded.useImmediate ? 'IMM' : 'REG'}`

                : 'A: --\nB: --'
        );

        this.aluDisplay.setText(

            `ALU: ${decoded.aluOperation ?? '--'}`
        );

        this.resultDisplay.setText(

            state.aluResult

                ? this.toHex(state.aluResult.result)

                : '--'
        );

        this.controlDisplay.setText(

            `RD: ${decoded.valid ? 'x' + decoded.rd : '--'}` +

            ` | SRC: ${decoded.valid
                ? Number(decoded.useImmediate)
                : '--'}\n` +

            `REG WRITE: ${state.writeEnable ? 1 : 0}`
        );

        this.refreshRegisters(state);

        this.drawDatapath(decoded.valid);


        const programEnd =
            this.exampleProgram.length * 4;

        const completed =
            this.processor.getPC() === programEnd;


        if (completed) {

            this.halted = true;

            this.statusDisplay.setText(
                'EXAMPLE PROGRAM COMPLETE // Reload or reset'
            );

            this.statusDisplay.setColor('#64ffda');

        } else if (!decoded.valid) {

            this.halted = true;

            this.statusDisplay.setText(
                'HALTED // Unsupported instruction'
            );

            this.statusDisplay.setColor('#ffca76');

        } else {

            this.halted = false;

            this.statusDisplay.setText(
                'READY // Writeback pending'
            );

            this.statusDisplay.setColor('#64ffda');
        }


        this.clockButton.setColor(

            this.halted ? '#52636c' : '#64ffda'
        );
    }


    public open(): void {

        this.refresh();

        this.container.setVisible(true);
    }


    public close(): void {

        this.container.setVisible(false);
    }


    public isOpen(): boolean {

        return this.container.visible;
    }
}
