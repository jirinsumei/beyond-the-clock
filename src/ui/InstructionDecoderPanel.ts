
import Phaser from 'phaser';

import InstructionDecoder from '../hardware/InstructionDecoder';

import InstructionFormatter from '../utils/InstructionFormatter';


export default class InstructionDecoderPanel {

    private scene: Phaser.Scene;
    private container: Phaser.GameObjects.Container;

    private instruction = 0x01468B33;

    private instructionBits:
        Phaser.GameObjects.Text[] = [];

    private fieldDisplays =
        new Map<string, Phaser.GameObjects.Text>();

    private controlDisplays =
        new Map<string, Phaser.GameObjects.Text>();

    private hexDisplay!: Phaser.GameObjects.Text;
    private assemblyDisplay!: Phaser.GameObjects.Text;

    private immediateDisplay!: Phaser.GameObjects.Text;


    constructor(scene: Phaser.Scene) {

        this.scene = scene;

        this.container = scene.add.container(480, 320);

        this.container.setDepth(200);

        this.createBackground();
        this.createHeader();
        this.createInstructionBits();
        this.createFields();
        this.createAssemblyDisplay();
        this.createControlSignals();
        this.createPresets();
        this.createFooter();

        this.refresh();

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

        background.setStrokeStyle(2, 0xb99cff);

        this.container.add([
            overlay,
            background
        ]);
    }


    private createHeader(): void {

        this.createText(
            -410, -280,
            'INSTRUCTION DECODER',
            24, '#b99cff'
        );

        this.createText(
            -410, -248,
            'RV32I // R-TYPE & I-TYPE INSTRUCTIONS',
            13, '#8299ad'
        );

        this.createText(
            -410, -215,
            'MACHINE INSTRUCTION',
            14
        );

        this.hexDisplay = this.createText(
            190, -220,
            '',
            22, '#64ffda'
        );
    }


    private getBitColor(bit: number): string {

        if (bit >= 25) return '#b99cff';
        if (bit >= 15) return '#82b9ff';
        if (bit >= 12) return '#b99cff';
        if (bit >= 7) return '#ffca76';

        return '#64ffda';
    }


    private createInstructionBits(): void {

        for (let i = 0; i < 32; i++) {

            const bit = 31 - i;

            const column = i % 16;
            const row = Math.floor(i / 16);

            const x = -410 + column * 51;
            const y = -190 + row * 42;

            this.createText(
                x + 8, y,
                String(bit),
                10,
                this.getBitColor(bit)
            );

            const cell = this.createButton(
                x, y + 12,
                '0',
                () => {

                    this.instruction = (
                        this.instruction ^ (1 << bit)
                    ) >>> 0;

                    this.refresh();
                }
            );

            cell.setFixedSize(42, 27);

            this.instructionBits.push(cell);
        }
    }


    private createFields(): void {

        this.createText(
            -410, -95,
            'RAW BIT FIELDS // R-TYPE LAYOUT',
            14, '#b99cff'
        );

        const fields = [

            {
                name: 'funct7',
                range: '31:25',
                color: '#b99cff'
            },
            {
                name: 'rs2',
                range: '24:20',
                color: '#82b9ff'
            },
            {
                name: 'rs1',
                range: '19:15',
                color: '#82b9ff'
            },
            {
                name: 'funct3',
                range: '14:12',
                color: '#b99cff'
            },
            {
                name: 'rd',
                range: '11:7',
                color: '#ffca76'
            },
            {
                name: 'opcode',
                range: '6:0',
                color: '#64ffda'
            }
        ];

        fields.forEach((field, i) => {

            const x = -410 + i * 137;

            this.createText(
                x, -70,
                `${field.name.toUpperCase()}`,
                13, field.color
            );

            this.createText(
                x, -52,
                `[${field.range}]`,
                11, '#8299ad'
            );

            const display = this.createText(
                x, -32,
                '',
                14, field.color
            );

            display.setFixedSize(126, 45);
            display.setPadding(6, 4);
            display.setBackgroundColor('#172631');

            this.fieldDisplays.set(
                field.name,
                display
            );
        });
    }


    private createAssemblyDisplay(): void {

        this.immediateDisplay = this.createText(
            35, 30,
            '',
            13,
            '#64ffda'
        );

        this.createText(
            -410, 30,
            'DECODED ASSEMBLY',
            13, '#8299ad'
        );

        this.assemblyDisplay = this.createText(
            -410, 50,
            '',
            22, '#64ffda'
        );
    }


    private createControlSignals(): void {

        this.createText(
            -410, 90,
            'DECODED CONTROL SIGNALS',
            14, '#b99cff'
        );

        const signals = [

            'RS1',
            'RS2',
            'RD',
            'ALU OP',
            'REG WRITE',
            'VALID'
        ];

        signals.forEach((signal, i) => {

            const x = -410 + i * 137;

            this.createText(
                x, 115,
                signal,
                12, '#8299ad'
            );

            const display = this.createText(
                x, 135,
                '',
                20, '#64ffda'
            );

            display.setFixedSize(126, 35);
            display.setPadding(6, 4);
            display.setBackgroundColor('#172631');

            this.controlDisplays.set(
                signal,
                display
            );
        });
    }


    private createPresets(): void {

        this.createText(
            -410, 185,
            'EXAMPLE INSTRUCTIONS',
            13, '#8299ad'
        );

        const presets = [
            { name: 'ADD', value: 0x01468B33 },
            { name: 'SUB', value: 0x41468B33 },
            { name: 'ADDI', value: 0x00D00093 },
            { name: 'SRAI', value: 0x4050D193 },
            { name: 'MUL', value: 0x03468B33 },
            { name: 'RESET', value: 0x00000000 }
        ];

        presets.forEach((preset, i) => {

            const button = this.createButton(
                -410 + i * 137,
                205,
                preset.name,
                () => {

                    this.instruction = preset.value;

                    this.refresh();
                }
            );

            button.setFixedSize(120, 28);
        });
    }


    private createFooter(): void {

        this.createText(
            -410, 260,
            'MUL requires the M extension',
            12, '#8299ad'
        );

        this.createText(
            240, 260,
            '[ E / ESC ] CLOSE',
            13, '#8299ad'
        );
    }


    private refresh(): void {

        const decoded = InstructionDecoder.decode(
            this.instruction
        );

        const hex = this.instruction
            .toString(16)
            .toUpperCase()
            .padStart(8, '0');

        this.hexDisplay.setText(`0x${hex}`);


        // Refresh the individual instruction bits.

        this.instructionBits.forEach((cell, i) => {

            const bit = 31 - i;

            const value =
                (this.instruction >>> bit) & 1;

            cell.setText(String(value));

            cell.setColor(
                value
                    ? this.getBitColor(bit)
                    : '#8299ad'
            );

            cell.setBackgroundColor(
                value ? '#303049' : '#172631'
            );
        });


        // Refresh the six instruction fields.

        const fields = [

            {
                name: 'funct7',
                value: decoded.funct7,
                width: 7
            },
            {
                name: 'rs2',
                value: decoded.rs2,
                width: 5
            },
            {
                name: 'rs1',
                value: decoded.rs1,
                width: 5
            },
            {
                name: 'funct3',
                value: decoded.funct3,
                width: 3
            },
            {
                name: 'rd',
                value: decoded.rd,
                width: 5
            },
            {
                name: 'opcode',
                value: decoded.opcode,
                width: 7
            }
        ];

        fields.forEach(field => {

            const binary = field.value
                .toString(2)
                .padStart(field.width, '0');

            this.fieldDisplays
                .get(field.name)
                ?.setText(
                    `${binary}\nDEC: ${field.value}`
                );
        });


        // Display the decoded assembly instruction.

        this.assemblyDisplay.setText(
            InstructionFormatter.toAssembly(decoded)
        );

        this.assemblyDisplay.setColor(
            decoded.valid
                ? '#64ffda'
                : '#ffca76'
        );

        this.immediateDisplay.setText(
            decoded.valid
                ? decoded.useImmediate
                    ? `FORMAT: I | IMM: ${decoded.immediate}`
                    : 'FORMAT: R | IMM: N/A'
                : 'FORMAT: UNSUPPORTED'
        );


        // Refresh the decoded control signals.

        const signals: Record<string, string> = {

            'RS1': `x${decoded.rs1}`,
            'RS2': decoded.valid && !decoded.useImmediate
                ? `x${decoded.rs2}`
                : 'N/A',
            'RD': `x${decoded.rd}`,

            'ALU OP':
                decoded.aluOperation ?? 'NULL',

            'REG WRITE':
                decoded.regWrite ? '1' : '0',

            'VALID':
                decoded.valid ? '1' : '0'
        };

        this.controlDisplays.forEach(
            (display, name) => {

                display.setText(signals[name]!);

                display.setColor(
                    decoded.valid
                        ? '#64ffda'
                        : '#ffca76'
                );
            }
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
