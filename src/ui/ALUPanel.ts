
import Phaser from 'phaser';
import ALU from '../hardware/ALU';
import type { ALUOperation } from '../hardware/ALU';

export default class ALUPanel {

    private container: Phaser.GameObjects.Container;

    private a = 0;
    private b = 0;

    private operation: ALUOperation = 'ADD';

    private aBits: Phaser.GameObjects.Text[] = [];
    private bBits: Phaser.GameObjects.Text[] = [];
    private resultBits: Phaser.GameObjects.Text[] = [];

    private operationButtons =
        new Map<ALUOperation, Phaser.GameObjects.Text>();

    private flags =
        new Map<string, Phaser.GameObjects.Text>();

    private resultText!: Phaser.GameObjects.Text;
    private aValue!: Phaser.GameObjects.Text;
    private bValue!: Phaser.GameObjects.Text;

    private scene: Phaser.Scene;

    constructor(scene: Phaser.Scene) {

        this.scene = scene;

        this.container = scene.add.container(480, 320);

        this.container.setDepth(200);

        this.createBackground();
        this.createHeader();
        this.createOperands();
        this.createOperations();
        this.createOutput();
        this.createFlags();
        this.createFooter();

        this.refresh();

        this.container.setVisible(false);
    }

    private createText(
        x: number,
        y: number,
        content: string,
        size: number = 16,
        color: string = '#c3dce4'
    ): Phaser.GameObjects.Text {

        const text = this.scene.add.text(
            x, y, content,
            {
                fontFamily: 'monospace',
                fontSize: `${size}px`,
                color: color
            }
        );

        this.container.add(text);

        return text;
    }

    private createBackground() {

        const overlay = this.scene.add.rectangle(
            0, 0, 960, 640,
            0x000000, 0.85
        );

        overlay.setInteractive();

        const background = this.scene.add.rectangle(
            0, 0, 780, 560,
            0x0b1822
        );

        background.setStrokeStyle(2, 0xffca76);

        this.container.add([
            overlay,
            background
        ]);
    }

    private createHeader() {

        this.createText(
            -350, -250,
            'ALU // EXECUTION TERMINAL',
            24, '#ffca76'
        );

        this.createText(
            -350, -215,
            '8-BIT COMBINATIONAL LOGIC',
            14, '#8299ad'
        );
    }

    private createBitRow(
        y: number,
        onToggle?: (bit: number) => void
    ): Phaser.GameObjects.Text[] {

        const bits: Phaser.GameObjects.Text[] = [];

        for (let i = 0; i < 8; i++) {

            const bit = 7 - i;

            const x = -350 + i * 90;

            const text = this.createText(
                x, y, '0', 26, '#8299ad'
            );

            text.setBackgroundColor('#172631');
            text.setPadding(24, 8);

            if (onToggle) {

                text.setInteractive({
                    useHandCursor: true
                });

                text.on('pointerdown', () => {

                    onToggle(bit);

                    this.refresh();
                });
            }

            bits.push(text);
        }

        return bits;
    }

    private createOperands() {

        this.createText(
            -350, -180,
            'OPERAND A', 16, '#64ffda'
        );

        this.aValue = this.createText(
            230, -180, '0'
        );

        this.aBits = this.createBitRow(
            -155,
            (bit) => {

                this.a ^= 1 << bit;
            }
        );

        this.createText(
            -350, -85,
            'OPERAND B', 16, '#64ffda'
        );

        this.bValue = this.createText(
            230, -85, '0'
        );

        this.bBits = this.createBitRow(
            -60,
            (bit) => {

                this.b ^= 1 << bit;
            }
        );
    }

    private createOperations() {

        const operations: ALUOperation[] = [
            'ADD',
            'SUB',
            'AND',
            'OR',
            'XOR'
        ];

        operations.forEach((operation, i) => {

            const button = this.createText(
                -350 + i * 145,
                15,
                operation,
                20
            );

            button.setPadding(22, 10);

            button.setInteractive({
                useHandCursor: true
            });

            button.on('pointerdown', () => {

                this.operation = operation;

                this.refresh();
            });

            this.operationButtons.set(
                operation,
                button
            );
        });
    }

    private createOutput() {

        this.createText(
            -350, 80,
            'RESULT BUS [7:0]',
            16, '#64ffda'
        );

        this.resultBits = this.createBitRow(105);

        this.resultText = this.createText(
            -350, 165,
            '',
            16, '#64ffda'
        );
    }

    private createFlags() {

        const names = [
            'Z', 'N', 'C', 'V'
        ];

        names.forEach((name, i) => {

            const flag = this.createText(
                -350 + i * 180,
                205,
                `${name}: 0`,
                20
            );

            this.flags.set(name, flag);
        });
    }

    private createFooter() {

        this.createText(
            -350, 250,
            '[ E / ESC ] CLOSE',
            14, '#8299ad'
        );

        const reset = this.createText(
            240, 245,
            '[ RESET ]',
            16, '#ffca76'
        );

        reset.setInteractive({
            useHandCursor: true
        });

        reset.on('pointerdown', () => {

            this.a = 0;
            this.b = 0;
            this.operation = 'ADD';

            this.refresh();
        });
    }

    private updateBits(
        bits: Phaser.GameObjects.Text[],
        value: number
    ) {

        bits.forEach((text, i) => {

            const bit = (value >> (7 - i)) & 1;

            text.setText(String(bit));

            text.setColor(
                bit ? '#64ffda' : '#8299ad'
            );

            text.setBackgroundColor(
                bit ? '#16443f' : '#172631'
            );
        });
    }

    private updateFlag(
        name: string,
        active: boolean
    ) {

        const flag = this.flags.get(name);

        if (!flag) {
            return;
        }

        flag.setText(
            `${name}: ${active ? 1 : 0}`
        );

        flag.setColor(
            active ? '#64ffda' : '#8299ad'
        );
    }

    private refresh() {

        const output = ALU.execute(
            this.a,
            this.b,
            this.operation
        );

        this.updateBits(this.aBits, this.a);
        this.updateBits(this.bBits, this.b);

        this.updateBits(
            this.resultBits,
            output.result
        );

        this.aValue.setText(`DEC: ${this.a}`);
        this.bValue.setText(`DEC: ${this.b}`);

        const signed = output.result >= 128
            ? output.result - 256
            : output.result;

        const hex = output.result
            .toString(16)
            .toUpperCase()
            .padStart(2, '0');

        this.resultText.setText(
            `UNSIGNED: ${output.result}   ` +
            `SIGNED: ${signed}   HEX: 0x${hex}`
        );

        this.updateFlag('Z', output.zero);
        this.updateFlag('N', output.negative);
        this.updateFlag('C', output.carry);
        this.updateFlag('V', output.overflow);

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
    }

    public open() {

        this.refresh();

        this.container.setVisible(true);
    }

    public close() {

        this.container.setVisible(false);
    }

    public isOpen(): boolean {

        return this.container.visible;
    }
}
