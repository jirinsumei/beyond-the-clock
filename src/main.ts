import './style.css';
import Phaser from 'phaser';
import BootROM from './scenes/bootROM';
import CPUCore from './scenes/CPUCore';

const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,

        width: 960,
        height: 640,
        
        parent: 'app',

        backgroundColor: '0b1220',

        pixelArt: true,

        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH
        },

        scene: [BootROM, CPUCore]

};

new Phaser.Game(config);

