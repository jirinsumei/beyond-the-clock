
import Phaser from 'phaser';


export default class Chip {

    public readonly bounds: Phaser.Geom.Rectangle;
    public readonly label: string;
    public readonly description: string;
    public readonly destination?: string;


    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        width: number,
        height: number,
        label: string,
        color: number,
        description: string = '',
        destination?: string
    ) {

        this.bounds = new Phaser.Geom.Rectangle(
            x, y, width, height
        );

        this.label = label;
        this.description = description;

        this.destination = destination;

        const graphics = scene.add.graphics();

        graphics.setDepth(0);

        // Chip shadow
        graphics.fillStyle(0x000000, 0.5);
        graphics.fillRect(
            x + 5, y + 6, width, height
        );

        // Metallic pins
        graphics.fillStyle(0x8299ad);

        for (let i = 12; i < width - 8; i += 18) {

            graphics.fillRect(
                x + i, y - 10, 8, 10
            );

            graphics.fillRect(
                x + i, y + height, 8, 10
            );
        }

        // Main chip package
        graphics.fillStyle(0x172631);
        graphics.fillRect(x, y, width, height);

        // Colored outline
        graphics.lineStyle(2, color);
        graphics.strokeRect(x, y, width, height);

        // Inner surface
        graphics.fillStyle(0x0a141e);
        graphics.fillRect(
            x + 8,
            y + 8,
            width - 16,
            height - 16
        );

        // Status indicators
        for (let i = 16; i < width - 16; i += 20) {

            graphics.fillStyle(
                color,
                Phaser.Math.Between(3, 10) / 10
            );

            graphics.fillRect(
                x + i,
                y + height - 28,
                10,
                8
            );
        }

        // Chip label
        scene.add.text(
            x + width / 2,
            y + height / 2 - 8,
            label,
            {
                fontSize: '16px',
                fontFamily: 'monospace',
                color: Phaser.Display.Color
                    .IntegerToColor(color).rgba
            }
        ).setOrigin(0.5).setDepth(0);
    }

    public collides(
        x: number,
        y: number,
        width: number,
        height: number
    ): boolean {

        const playerBounds = new Phaser.Geom.Rectangle(
            x - width / 2,
            y - height / 2,
            width,
            height
        );

        return Phaser.Geom.Intersects.RectangleToRectangle(
            playerBounds,
            this.bounds
        );
    }

    public isNearby(
        x: number,
        y: number,
        range: number = 70
    ): boolean {

        const closestX = Phaser.Math.Clamp(
            x,
            this.bounds.left,
            this.bounds.right
        );

        const closestY = Phaser.Math.Clamp(
            y,
            this.bounds.top,
            this.bounds.bottom
        );

        const distance = Phaser.Math.Distance.Between(
            x, y,
            closestX, closestY
        );

        return distance <= range;
    }
}




