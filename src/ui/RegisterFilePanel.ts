
import Phaser from 'phaser';
import RegisterFile from '../hardware/RegisterFile';

type Port = 'RS1' | 'RS2' | 'RD';

export default class RegisterFilePanel {

    private scene: Phaser.Scene;
    private container: Phaser.GameObjects.Container;

    private registerFile = new RegisterFile();

    private rs1 = 1;
    private rs2 = 2;
    private rd = 3;

    private writeData = 0;
    private writeEnable = true;

    private cycle = 0;

    private selectedPort: Port = 'RD';

    private registerCells: Phaser.GameObjects.Text[] = [];
    private dataBits: Phaser.GameObjects.Text[] = [];

    private portButtons =
        new Map<Port, Phaser.GameObjects.Text>();

    private readData1!: Phaser.GameObjects.Text;
    private readData2!: Phaser.GameObjects.Text;

    private writeAddress!: Phaser.GameObjects.Text;
    private writeDataText!: Phaser.GameObjects.Text;

    private writeEnableButton!: Phaser.GameObjects.Text;
    private cycleText!: Phaser.GameObjects.Text;
    private statusText!: Phaser.GameObjects.Text;

    private readonly aliases = [
        'zero', 'ra', 'sp', 'gp',
        'tp', 't0', 't1', 't2',
        's0', 's1', 'a0', 'a1',
        'a2', 'a3', 'a4', 'a5',
        'a6', 'a7', 's2', 's3',
        's4', 's5', 's6', 's7',
        's8', 's9', 's10', 's11',
        't3', 't4', 't5', 't6'
    ];

    constructor(scene: Phaser.Scene) {

        this.scene = scene;

        this.container = scene.add.container(480, 320);

        this.container.setDepth(200);

        this.createBackground();
        this.createHeader();
        this.createPortButtons();
        this.createRegisterGrid();
        this.createReadOutputs();
        this.createWriteControls();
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
                color: color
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

        background.setStrokeStyle(2, 0x82b9ff);

        this.container.add([
            overlay,
            background
        ]);
    }

    private createHeader(): void {

        this.createText(
            -410, -280,
            'REGISTER FILE // RV32I',
            24, '#82b9ff'
        );

        this.createText(
            -410, -248,
            '32 x 32-BIT REGISTERS | 2 READ / 1 WRITE',
            13, '#8299ad'
        );

        this.cycleText = this.createText(
            285, -275,
            'CLK: 0',
            16, '#82b9ff'
        );
    }

    private createPortButtons(): void {

        const ports: Port[] = [
            'RS1', 'RS2', 'RD'
        ];

        ports.forEach((port, i) => {

            const button = this.createButton(
                -410 + i * 165,
                -222,
                `SELECT ${port}`,
                () => {

                    this.selectedPort = port;

                    this.refresh();
                }
            );

            this.portButtons.set(port, button);
        });

        this.createText(
            110, -215,
            'CLICK A REGISTER',
            13, '#8299ad'
        );
    }

    private createRegisterGrid(): void {

        for (let i = 0; i < 32; i++) {

            const column = i % 8;
            const row = Math.floor(i / 8);

            const x = -410 + column * 103;
            const y = -180 + row * 52;

            const cell = this.createText(
                x, y,
                '',
                12
            );

            cell.setFixedSize(96, 46);
            cell.setPadding(5, 4);
            cell.setBackgroundColor('#172631');

            cell.setInteractive({
                useHandCursor: true
            });

            cell.on('pointerdown', () => {

                this.selectRegister(i);
            });

            this.registerCells.push(cell);
        }
    }

    private selectRegister(address: number): void {

        switch (this.selectedPort) {

            case 'RS1':
                this.rs1 = address;
                break;

            case 'RS2':
                this.rs2 = address;
                break;

            case 'RD':
                this.rd = address;
                break;
        }

        this.refresh();
    }

    private createReadOutputs(): void {

        this.readData1 = this.createText(
            -410, 40,
            '',
            14, '#64ffda'
        );

        this.readData2 = this.createText(
            -410, 65,
            '',
            14, '#64ffda'
        );

        this.writeAddress = this.createText(
            65, 40,
            '',
            14, '#ffca76'
        );
    }

    private createWriteControls(): void {

        this.writeDataText = this.createText(
            -410, 100,
            '',
            14, '#ffca76'
        );

        for (let i = 0; i < 32; i++) {

            const bit = 31 - i;

            const column = i % 16;
            const row = Math.floor(i / 16);

            const x = -410 + column * 51;
            const y = 125 + row * 45;

            this.createText(
                x + 8, y,
                String(bit),
                10, '#8299ad'
            );

            const button = this.createButton(
                x, y + 12,
                '0',
                () => {

                    this.writeData =
                        (this.writeData ^ (1 << bit)) >>> 0;

                    this.refresh();
                }
            );

            button.setFixedSize(42, 27);

            this.dataBits.push(button);
        }

        this.writeEnableButton = this.createButton(
            -410, 220,
            'WE: 1',
            () => {

                this.writeEnable = !this.writeEnable;

                this.refresh();
            }
        );

        this.createButton(
            -270, 220,
            '[ PULSE CLOCK ]',
            () => {

                this.pulseClock();
            }
        );

        this.createButton(
            -50, 220,
            '[ CLEAR DATA ]',
            () => {

                this.writeData = 0;

                this.refresh();
            }
        );

        this.createButton(
            170, 220,
            '[ RESET ]',
            () => {

                this.reset();
            }
        );

        this.statusText = this.createText(
            -410, 255,
            'Awaiting clock edge',
            13, '#64ffda'
        );
    }

    private createFooter(): void {

        this.createText(
            240, 278,
            '[ E / ESC ] CLOSE',
            13, '#8299ad'
        );
    }

    private pulseClock(): void {

        this.registerFile.clock(
            this.rd,
            this.writeData,
            this.writeEnable
        );

        this.cycle++;

        if (!this.writeEnable) {

            this.statusText.setText(
                'Write disabled: register state unchanged'
            );

        } else if (this.rd === 0) {

            this.statusText.setText(
                'Write to x0 ignored'
            );

        } else {

            this.statusText.setText(
                `Stored 0x${this.toHex(this.writeData)} in x${this.rd}`
            );
        }

        this.refresh();
    }

    private reset(): void {

        this.registerFile.reset();

        this.writeData = 0;
        this.cycle = 0;

        this.statusText.setText(
            'All registers reset'
        );

        this.refresh();
    }

    private toHex(value: number): string {

        return (value >>> 0)
            .toString(16)
            .toUpperCase()
            .padStart(8, '0');
    }

    private refreshRegisters(): void {

        const values =
            this.registerFile.getRegisters();

        this.registerCells.forEach((cell, i) => {

            const value = values[i]!;

            const isRead =
                i === this.rs1 || i === this.rs2;

            const isWrite = i === this.rd;

            cell.setText(
                `x${i} ${this.aliases[i]}\n` +
                this.toHex(value)
            );

            if (isWrite) {

                cell.setColor('#ffca76');
                cell.setBackgroundColor('#493b23');

            } else if (isRead) {

                cell.setColor('#64ffda');
                cell.setBackgroundColor('#16443f');

            } else {

                cell.setColor(
                    i === 0 ? '#8299ad' : '#c3dce4'
                );

                cell.setBackgroundColor('#172631');
            }
        });
    }

    private refreshPorts(): void {

        this.portButtons.forEach((button, port) => {

            const selected =
                port === this.selectedPort;

            button.setColor(
                selected ? '#82b9ff' : '#8299ad'
            );

            button.setBackgroundColor(
                selected ? '#243b52' : '#172631'
            );
        });

        const output = this.registerFile.readPorts(
            this.rs1,
            this.rs2
        );

        this.readData1.setText(
            `RS1: x${this.rs1} -> 0x${this.toHex(output.readData1)}`
        );

        this.readData2.setText(
            `RS2: x${this.rs2} -> 0x${this.toHex(output.readData2)}`
        );

        this.writeAddress.setText(
            `RD: x${this.rd} | ${this.rd.toString(2).padStart(5, '0')}`
        );
    }

    private refreshWriteData(): void {

        this.dataBits.forEach((button, i) => {

            const bit =
                (this.writeData >>> (31 - i)) & 1;

            button.setText(String(bit));

            button.setColor(
                bit ? '#ffca76' : '#8299ad'
            );

            button.setBackgroundColor(
                bit ? '#493b23' : '#172631'
            );
        });

        this.writeDataText.setText(
            `WRITE DATA: 0x${this.toHex(this.writeData)}`
        );

        this.writeEnableButton.setText(
            `WE: ${this.writeEnable ? 1 : 0}`
        );

        this.writeEnableButton.setColor(
            this.writeEnable ? '#64ffda' : '#8299ad'
        );

        this.cycleText.setText(
            `CLK: ${this.cycle}`
        );
    }

    private refresh(): void {

        this.refreshRegisters();
        this.refreshPorts();
        this.refreshWriteData();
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
