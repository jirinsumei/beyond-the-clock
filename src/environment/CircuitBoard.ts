
import Phaser from 'phaser';

export default class CircuitBoard {

    private scene: Phaser.Scene;
    private graphics: Phaser.GameObjects.Graphics;

    constructor(scene: Phaser.Scene) {

        this.scene = scene;
        this.graphics = scene.add.graphics();

        this.graphics.setDepth(-10);

        this.drawFloor();
        this.drawTraces();
        this.drawVias();
    }

    private drawFloor() {

        // Main PCB surface
        this.graphics.fillStyle(0x0b1822);
        this.graphics.fillRect(0, 0, 960, 640);

        // Background grid
        this.graphics.lineStyle(1, 0x1b3541, 0.6);

        for (let x = 0; x < 960; x += 40) {
            this.graphics.lineBetween(x, 0, x, 640);
        }

        for (let y = 0; y < 640; y += 40) {
            this.graphics.lineBetween(0, y, 960, y);
        }

        // Outer board boundary
        this.graphics.lineStyle(3, 0x47616a);
        this.graphics.strokeRect(16, 16, 928, 608);
    }

    private drawTraces() {

        // Upper data bus
        for (let i = 0; i < 3; i++) {

            this.drawTrace([
                [40, 290 + i * 20],
                [220 + i * 20, 290 + i * 20],
                [220 + i * 20, 220 + i * 20],
                [740 - i * 20, 220 + i * 20],
                [740 - i * 20, 290 + i * 20],
                [920, 290 + i * 20]
            ]);
        }

        // Lower data bus
        for (let i = 0; i < 2; i++) {

            this.drawTrace([
                [40, 440 + i * 20],
                [290 + i * 20, 440 + i * 20],
                [290 + i * 20, 370 + i * 20],
                [670 - i * 20, 370 + i * 20],
                [670 - i * 20, 440 + i * 20],
                [920, 440 + i * 20]
            ]);
        }

        // Central vertical bus
        this.drawTrace([
            [480, 100],
            [480, 560]
        ]);
    }

    private drawTrace(points: number[][]) {

        // Dark outer glow
        this.graphics.lineStyle(10, 0x164a50, 0.4);
        this.drawPath(points);

        // Main conductive trace
        this.graphics.lineStyle(5, 0x247e83);
        this.drawPath(points);

        // Bright center
        this.graphics.lineStyle(1, 0x64ffda, 0.6);
        this.drawPath(points);

        // Animated data packet
        this.createPacket(points);
    }

    private drawPath(points: number[][]) {

        this.graphics.beginPath();

        this.graphics.moveTo(
            points[0][0],
            points[0][1]
        );

        for (let i = 1; i < points.length; i++) {

            this.graphics.lineTo(
                points[i][0],
                points[i][1]
            );
        }

        this.graphics.strokePath();
    }

    private drawVias() {

        for (let x = 40; x <= 920; x += 80) {

            for (let y = 120; y <= 560; y += 80) {

                this.graphics.fillStyle(0x34515b);
                this.graphics.fillCircle(x, y, 4);

                this.graphics.fillStyle(0x081018);
                this.graphics.fillCircle(x, y, 2);
            }
        }
    }

    private createPacket(points: number[][]) {

        const path = new Phaser.Curves.Path(
            points[0][0],
            points[0][1]
        );

        for (let i = 1; i < points.length; i++) {

            path.lineTo(
                points[i][0],
                points[i][1]
            );
        }

        const packet = this.scene.add.circle(
            points[0][0],
            points[0][1],
            4,
            0x64ffda
        );

        packet.setDepth(-5);

        const progress = { t: 0 };

        this.scene.tweens.add({

            targets: progress,

            t: 1,

            duration: path.getLength() / 150 * 1000,

            repeat: -1,

            delay: Phaser.Math.Between(0, 1500),

            onUpdate: () => {

                const position = path.getPoint(progress.t);

                if (position) {
                    packet.setPosition(
                        position.x,
                        position.y
                    );
                }
            }
        });
    }
}
