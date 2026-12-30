
import Phaser from 'phaser';
import ALU from '../hardware/ALU';

import type {
    ALUOperation,
    ALUWidth
} from '../hardware/ALU';

export default class ALUPanel {

    private scene: Phaser.Scene;
    private container: Phaser.GameObjects.Container;

    private width: ALUWidth = 8;

    private a = 0;
    private b = 0;

    private operation: ALUOperation = 'ADD';

    private aBits: Phaser.GameObjects.Text[] = [];
    private bBits: Phaser.GameObjects.Text[] = [];
    private resultBits: Phaser.GameObjects.Text[] = [];

    private operationButtons =
        new Map<ALUOperation, Phaser.GameObjects.Text>();

    private widthButtons =
        new Map<ALUWidth, Phaser.GameObjects.Text>();

    private flags =
        new Map<string, Phaser.GameObjects.Text>();

    private aValue!: Phaser.GameObjects.Text;
    private bValue!: Phaser.GameObjects.Text;
    private resultValue!: Phaser.GameObjects.Text;

    constructor(scene: Phaser.Scene) {

        this.scene = scene;

        this.container = scene.add.container(480, 320);

        this.container.setDepth(200);

        this.buildPanel();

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

    private buildPanel(): void {

        this.container.removeAll(true);

        this.aBits = [];
        this.bBits = [];
        this.resultBits = [];

        this.operationButtons.clear();
        this.widthButtons.clear();
        this.flags.clear();

        this.createBackground();
        this.createHeader();
        this.createOperands();
        this.createOperations();
        this.createOutput();
        this.createFlags();
        this.createFooter();

        this.refresh();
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

        background.setStrokeStyle(2, 0xffca76);

        this.container.add([
            overlay,
            background
        ]);
    }

    private createHeader(): void {

        this.createText(
            -410, -280,
            'ALU // EXECUTION TERMINAL',
            24, '#ffca76'
        );

        const widths: ALUWidth[] = [8, 32];

        widths.forEach((width, i) => {

            const button = this.createButton(
                -410 + i * 160,
                -242,
                `${width}-BIT MODE`,
                () => this.setWidth(width)
            );

            this.widthButtons.set(width, button);
        });

        this.createText(
            90, -235,
            'RV32I INTEGER OPERATIONS',
            13, '#8299ad'
        );
    }

    private setWidth(width: ALUWidth): void {

        if (this.width === width) return;

        this.width = width;

        if (width === 8) {

            this.a &= 0xFF;
            this.b &= 0xFF;
        }

        this.buildPanel();
    }

    private createBitRow(
        y: number,
        onToggle?: (bit: number) => void
    ): Phaser.GameObjects.Text[] {

        const bits: Phaser.GameObjects.Text[] = [];

        const columns =
            this.width === 32 ? 16 : 8;

        const spacing =
            this.width === 32 ? 51 : 103;

        for (let i = 0; i < this.width; i++) {

            const bit = this.width - 1 - i;

            const column = i % columns;
            const row = Math.floor(i / columns);

            const x = -410 + column * spacing;
            const bitY = y + row * 36;

            this.createText(
                x + 8, bitY,
                String(bit),
                10, '#8299ad'
            );

            const cell = this.createText(
                x, bitY + 12,
                '0',
                14
            );

            cell.setFixedSize(
                this.width === 32 ? 42 : 90,
                23
            );

            cell.setPadding(8, 3);
            cell.setBackgroundColor('#172631');

            if (onToggle) {

                cell.setInteractive({
                    useHandCursor: true
                });

                cell.on('pointerdown', () => {

                    onToggle(bit);

                    this.refresh();
                });
            }

            bits.push(cell);
        }

        return bits;
    }

    private createOperands(): void {

        this.createText(
            -410, -205,
            'OPERAND A',
            14, '#82b9ff'
        );

        this.aValue = this.createText(
            -220, -205, '',
            14, '#82b9ff'
        );

        this.aBits = this.createBitRow(
            -185,
            bit => {

                this.a =
                    (this.a ^ (1 << bit)) >>> 0;
            }
        );

        this.createText(
            -410, -105,
            'OPERAND B',
            14, '#82b9ff'
        );

        this.bValue = this.createText(
            -220, -105, '',
            14, '#82b9ff'
        );

        this.bBits = this.createBitRow(
            -85,
            bit => {

                this.b =
                    (this.b ^ (1 << bit)) >>> 0;
            }
        );
    }

    private createOperations(): void {

        const operations: ALUOperation[] = [
            'ADD', 'SUB', 'AND', 'OR', 'XOR',
            'SLL', 'SRL', 'SRA', 'SLT', 'SLTU'
        ];

        operations.forEach((operation, i) => {

            const column = i % 5;
            const row = Math.floor(i / 5);

            const button = this.createButton(
                -410 + column * 165,
                -5 + row * 33,
                operation,
                () => {

                    this.operation = operation;

                    this.refresh();
                }
            );

            button.setFixedSize(145, 28);

            this.operationButtons.set(
                operation, button
            );
        });
    }

    private createOutput(): void {

        this.createText(
            -410, 68,
            'RESULT',
            14, '#64ffda'
        );

        this.resultValue = this.createText(
            -220, 68, '',
            14, '#64ffda'
        );

        this.resultBits = this.createBitRow(90);
    }

    private createFlags(): void {

        const names = [
            'ZERO',
            'NEGATIVE',
            'CARRY',
            'OVERFLOW'
        ];

        names.forEach((name, i) => {

            const flag = this.createText(
                -410 + i * 205,
                190,
                `${name}: 0`,
                14, '#8299ad'
            );

            flag.setPadding(8, 5);
            flag.setBackgroundColor('#172631');

            this.flags.set(name, flag);
        });
    }

    private createFooter(): void {

        this.createButton(
            -410, 240,
            '[ RESET OPERANDS ]',
            () => {

                this.a = 0;
                this.b = 0;
                this.operation = 'ADD';

                this.refresh();
            }
        );

        this.createText(
            240, 250,
            '[ E / ESC ] CLOSE',
            13, '#8299ad'
        );
    }

    private formatValue(value: number): string {

        const signBit =
            2 ** (this.width - 1);

        const signed = value >= signBit
            ? value - 2 ** this.width
            : value;

        const hex = value
            .toString(16)
            .toUpperCase()
            .padStart(this.width / 4, '0');

        return (
            `HEX: ${hex} | ` +
            `U: ${value} | S: ${signed}`
        );
    }

    private refreshBits(
        cells: Phaser.GameObjects.Text[],
        value: number,
        activeColor: string,
        activeBackground: string
    ): void {

        cells.forEach((cell, i) => {

            const bit =
                (value >>> (this.width - 1 - i)) & 1;

            cell.setText(String(bit));

            cell.setColor(
                bit ? activeColor : '#8299ad'
            );

            cell.setBackgroundColor(
                bit ? activeBackground : '#172631'
            );
        });
    }

    private refresh(): void {

        const output = ALU.execute(
            this.a,
            this.b,
            this.operation,
            this.width
        );

        this.refreshBits(
            this.aBits,
            this.a,
            '#82b9ff',
            '#243b52'
        );

        this.refreshBits(
            this.bBits,
            this.b,
            '#82b9ff',
            '#243b52'
        );

        this.refreshBits(
            this.resultBits,
            output.result,
            '#64ffda',
            '#16443f'
        );

        this.aValue.setText(
            this.formatValue(this.a)
        );

        this.bValue.setText(
            this.formatValue(this.b)
        );

        this.resultValue.setText(
            this.formatValue(output.result)
        );

        this.operationButtons.forEach(
            (button, operation) => {

                const selected =
                    operation === this.operation;

                button.setColor(
                    selected ? '#ffca76' : '#8299ad'
                );

                button.setBackgroundColor(
                    selected ? '#493b23' : '#172631'
                );
            }
        );

        this.widthButtons.forEach(
            (button, width) => {

                const selected =
                    width === this.width;

                button.setColor(
                    selected ? '#82b9ff' : '#8299ad'
                );

                button.setBackgroundColor(
                    selected ? '#243b52' : '#172631'
                );
            }
        );

        const values = {
            ZERO: output.zero,
            NEGATIVE: output.negative,
            CARRY: output.carry,
            OVERFLOW: output.overflow
        };

        this.flags.forEach((flag, name) => {

            const active =
                values[name as keyof typeof values];

            flag.setText(
                `${name}: ${active ? 1 : 0}`
            );

            flag.setColor(
                active ? '#64ffda' : '#8299ad'
            );

            flag.setBackgroundColor(
                active ? '#16443f' : '#172631'
            );
        });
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

