
import BaseScene from './BaseScene';
import CircuitBoard from '../environment/CircuitBoard';
import Chip from '../environment/Chip';

export default class BootROM extends BaseScene {

    constructor() {
        super('BootROM');
    }

    create() {

        this.cameras.main.setBackgroundColor('#0b1220');

        new CircuitBoard(this);

        this.chips = [

            new Chip(
                this, 70, 100,
                270, 100,
                'BOOT MEMORY', 0x64ffda,
                'Oghenetejiri Nsumei\n\n' +
                'Computer Engineering\n' +
                'University of Massachusetts Lowell\n\n' +
                'GPA: 3.97 / 4.00'
            ),

            new Chip(
                this, 620, 100,
                270, 100,
                'CPU GATEWAY', 0xb49aff,
                'Enter the CPU architecture sector.',
                'CPUCore'
            ),

            new Chip(
                this, 70, 490,
                270, 80,
                'ABOUT ME', 0x64ffda,
                'Computer Engineering student interested ' +
                'in FPGA development, RTL design, ' +
                'and CPU/GPU architecture.'
            ),

            new Chip(
                this, 620, 490,
                270, 80,
                'DEBUG PORT', 0xffca76,
                'GitHub: github.com/jirinsumei\n\n' +
                'Resume and contact interface coming soon.'
            )
        ];

        this.add.text(30, 25, 'BOOT ROM', {
            fontSize: '28px',
            fontFamily: 'monospace',
            color: '#64ffda'
        });

        this.add.text(30, 65, 'SYSTEM INITIALIZED', {
            fontSize: '14px',
            fontFamily: 'monospace',
            color: '#8299ad'
        });

        this.initializeScene(480, 320);
    }
}

