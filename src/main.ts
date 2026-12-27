import './style.css';
import Phaser from 'phaser';
import BOOTROM from './scenes/bootROM';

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

        scene: [BOOTROM]

};

new Phaser.Game(config);

