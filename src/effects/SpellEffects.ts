/**
 * Sistema de efectos visuales para hechizos
 * Cada elemento tiene efectos únicos y distintivos
 */

import Phaser from 'phaser';
import { SpellElement, SpellDefinition } from '../config/SpellDefinitions';

export class SpellEffects {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Crear efecto de lanzamiento según el elemento
   */
  createCastEffect(x: number, y: number, spell: SpellDefinition): void {
    switch (spell.element) {
      case 'fire':
        this.createFireCastEffect(x, y, spell.effectColor);
        break;
      case 'ice':
        this.createIceCastEffect(x, y, spell.effectColor);
        break;
      case 'lightning':
        this.createLightningCastEffect(x, y, spell.effectColor);
        break;
      case 'holy':
        this.createHolyCastEffect(x, y, spell.effectColor);
        break;
      case 'arcane':
        this.createArcaneCastEffect(x, y, spell.effectColor);
        break;
      case 'nature':
        this.createNatureCastEffect(x, y, spell.effectColor);
        break;
      case 'dark':
        this.createDarkCastEffect(x, y, spell.effectColor);
        break;
      default:
        this.createGenericCastEffect(x, y, spell.effectColor);
    }
  }

  /**
   * Crear proyectil según el elemento
   */
  createProjectile(
    startX: number,
    startY: number,
    targetX: number,
    targetY: number,
    spell: SpellDefinition,
    onComplete: () => void
  ): void {
    const distance = Phaser.Math.Distance.Between(startX, startY, targetX, targetY);
    const duration = (distance / (spell.projectileSpeed || 300)) * 1000;

    switch (spell.element) {
      case 'fire':
        this.createFireProjectile(startX, startY, targetX, targetY, duration, spell, onComplete);
        break;
      case 'ice':
        this.createIceProjectile(startX, startY, targetX, targetY, duration, spell, onComplete);
        break;
      case 'lightning':
        this.createLightningProjectile(startX, startY, targetX, targetY, duration, spell, onComplete);
        break;
      case 'arcane':
        this.createArcaneProjectile(startX, startY, targetX, targetY, duration, spell, onComplete);
        break;
      default:
        this.createGenericProjectile(startX, startY, targetX, targetY, duration, spell, onComplete);
    }
  }

  /**
   * Crear efecto de impacto según el elemento
   */
  createImpactEffect(x: number, y: number, spell: SpellDefinition): void {
    switch (spell.element) {
      case 'fire':
        this.createFireImpact(x, y, spell);
        break;
      case 'ice':
        this.createIceImpact(x, y, spell);
        break;
      case 'lightning':
        this.createLightningImpact(x, y, spell);
        break;
      case 'holy':
        this.createHolyImpact(x, y, spell);
        break;
      case 'arcane':
        this.createArcaneImpact(x, y, spell);
        break;
      case 'nature':
        this.createNatureImpact(x, y, spell);
        break;
      case 'dark':
        this.createDarkImpact(x, y, spell);
        break;
      default:
        this.createGenericImpact(x, y, spell);
    }
  }

  /**
   * Crear efecto de curación
   */
  createHealEffect(x: number, y: number, spell: SpellDefinition): void {
    // Partículas verdes que suben
    for (let i = 0; i < 12; i++) {
      const offsetX = (Math.random() - 0.5) * 40;
      const particle = this.scene.add.circle(x + offsetX, y + 20, 4, 0x44ff44, 0.8);
      particle.setDepth(25);

      this.scene.tweens.add({
        targets: particle,
        y: y - 40 - Math.random() * 30,
        alpha: 0,
        scale: 0.3,
        duration: 800 + Math.random() * 400,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy()
      });
    }

    // Cruz de curación
    const cross = this.scene.add.graphics();
    cross.setDepth(24);
    cross.fillStyle(0x88ff88, 0.8);
    cross.fillRect(x - 3, y - 15, 6, 30);
    cross.fillRect(x - 15, y - 3, 30, 6);

    this.scene.tweens.add({
      targets: cross,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 600,
      onComplete: () => cross.destroy()
    });

    // Círculo de luz
    const glow = this.scene.add.circle(x, y, 25, 0x44ff44, 0.3);
    glow.setDepth(23);

    this.scene.tweens.add({
      targets: glow,
      scale: 2,
      alpha: 0,
      duration: 500,
      onComplete: () => glow.destroy()
    });

    // Destellos brillantes
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const sparkle = this.scene.add.star(
        x + Math.cos(angle) * 20,
        y + Math.sin(angle) * 20,
        4, 2, 6, 0xffffff, 0.9
      );
      sparkle.setDepth(26);

      this.scene.tweens.add({
        targets: sparkle,
        alpha: 0,
        scale: 0,
        duration: 400,
        delay: i * 50,
        onComplete: () => sparkle.destroy()
      });
    }
  }

  // === EFECTOS DE FUEGO ===

  private createFireCastEffect(x: number, y: number, color: number): void {
    // Llamas que suben
    for (let i = 0; i < 8; i++) {
      const offsetX = (Math.random() - 0.5) * 30;
      const flame = this.scene.add.ellipse(x + offsetX, y, 8, 12, 0xff6600, 0.9);
      flame.setDepth(21);

      this.scene.tweens.add({
        targets: flame,
        y: y - 30 - Math.random() * 20,
        scaleX: 0.3,
        scaleY: 2,
        alpha: 0,
        duration: 400 + Math.random() * 200,
        onComplete: () => flame.destroy()
      });
    }

    // Brillo central
    const glow = this.scene.add.circle(x, y, 15, 0xff4400, 0.6);
    glow.setDepth(20);
    this.scene.tweens.add({
      targets: glow,
      scale: 2,
      alpha: 0,
      duration: 300,
      onComplete: () => glow.destroy()
    });
  }

  private createFireProjectile(
    startX: number, startY: number,
    targetX: number, targetY: number,
    duration: number, spell: SpellDefinition,
    onComplete: () => void
  ): void {
    // Núcleo de fuego
    const core = this.scene.add.circle(startX, startY, 10, 0xffff00, 1);
    core.setDepth(22);

    // Llama exterior
    const flame = this.scene.add.ellipse(startX, startY, 16, 24, 0xff6600, 0.8);
    flame.setDepth(21);

    // Brillo
    const glow = this.scene.add.circle(startX, startY, 20, 0xff4400, 0.4);
    glow.setDepth(20);

    // Trail de fuego
    const trailInterval = this.scene.time.addEvent({
      delay: 40,
      callback: () => {
        if (!core.active) return;

        // Partículas de fuego
        for (let i = 0; i < 2; i++) {
          const trail = this.scene.add.ellipse(
            core.x + (Math.random() - 0.5) * 10,
            core.y + (Math.random() - 0.5) * 10,
            6, 10,
            Math.random() > 0.5 ? 0xff6600 : 0xff4400,
            0.8
          );
          trail.setDepth(19);

          this.scene.tweens.add({
            targets: trail,
            y: trail.y - 15,
            scaleX: 0.2,
            alpha: 0,
            duration: 200,
            onComplete: () => trail.destroy()
          });
        }

        // Chispas
        if (Math.random() > 0.7) {
          const spark = this.scene.add.circle(
            core.x + (Math.random() - 0.5) * 15,
            core.y + (Math.random() - 0.5) * 15,
            2, 0xffff00, 1
          );
          spark.setDepth(23);

          this.scene.tweens.add({
            targets: spark,
            alpha: 0,
            duration: 150,
            onComplete: () => spark.destroy()
          });
        }
      },
      repeat: Math.floor(duration / 40)
    });

    // Rotación de la llama
    this.scene.tweens.add({
      targets: flame,
      angle: 360,
      duration: duration,
      repeat: 0
    });

    this.scene.tweens.add({
      targets: [core, flame, glow],
      x: targetX,
      y: targetY,
      duration,
      ease: 'Linear',
      onComplete: () => {
        trailInterval.destroy();
        core.destroy();
        flame.destroy();
        glow.destroy();
        onComplete();
      }
    });
  }

  private createFireImpact(x: number, y: number, spell: SpellDefinition): void {
    const radius = spell.radius || 30;

    // Explosión central
    const explosion = this.scene.add.circle(x, y, radius * 0.3, 0xffff00, 1);
    explosion.setDepth(22);

    this.scene.tweens.add({
      targets: explosion,
      scale: 3,
      alpha: 0,
      duration: 300,
      onComplete: () => explosion.destroy()
    });

    // Anillo de fuego
    const ring = this.scene.add.circle(x, y, 10);
    ring.setStrokeStyle(8, 0xff4400, 1);
    ring.setFillStyle(0x000000, 0);
    ring.setDepth(21);

    this.scene.tweens.add({
      targets: ring,
      scale: radius / 10,
      alpha: 0,
      duration: 400,
      onComplete: () => ring.destroy()
    });

    // Llamas que salen en todas direcciones
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const flame = this.scene.add.ellipse(x, y, 8, 16, 0xff6600, 0.9);
      flame.setRotation(angle + Math.PI / 2);
      flame.setDepth(20);

      this.scene.tweens.add({
        targets: flame,
        x: x + Math.cos(angle) * (radius * 1.2),
        y: y + Math.sin(angle) * (radius * 1.2),
        scaleX: 0.3,
        alpha: 0,
        duration: 350,
        onComplete: () => flame.destroy()
      });
    }

    // Chispas
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * radius;
      const spark = this.scene.add.circle(
        x + Math.cos(angle) * dist * 0.3,
        y + Math.sin(angle) * dist * 0.3,
        2 + Math.random() * 2,
        0xffff00, 1
      );
      spark.setDepth(23);

      this.scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * (radius + 20),
        y: y + Math.sin(angle) * (radius + 20) - 10,
        alpha: 0,
        duration: 400 + Math.random() * 200,
        onComplete: () => spark.destroy()
      });
    }
  }

  // === EFECTOS DE HIELO ===

  private createIceCastEffect(x: number, y: number, color: number): void {
    // Cristales de hielo
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const crystal = this.scene.add.polygon(x, y, [0, -8, 4, 0, 0, 8, -4, 0], 0x88ddff, 0.8);
      crystal.setRotation(angle);
      crystal.setDepth(21);

      this.scene.tweens.add({
        targets: crystal,
        x: x + Math.cos(angle) * 25,
        y: y + Math.sin(angle) * 25,
        alpha: 0,
        scale: 0.5,
        duration: 400,
        onComplete: () => crystal.destroy()
      });
    }

    // Niebla fría
    const mist = this.scene.add.circle(x, y, 20, 0xaaddff, 0.4);
    mist.setDepth(20);
    this.scene.tweens.add({
      targets: mist,
      scale: 2,
      alpha: 0,
      duration: 500,
      onComplete: () => mist.destroy()
    });
  }

  private createIceProjectile(
    startX: number, startY: number,
    targetX: number, targetY: number,
    duration: number, spell: SpellDefinition,
    onComplete: () => void
  ): void {
    // Cristal de hielo principal
    const crystal = this.scene.add.polygon(startX, startY,
      [0, -12, 6, -4, 6, 4, 0, 12, -6, 4, -6, -4],
      0x88ddff, 0.9
    );
    crystal.setDepth(22);
    crystal.setStrokeStyle(1, 0xffffff, 0.8);

    // Brillo helado
    const glow = this.scene.add.circle(startX, startY, 15, 0x44aaff, 0.3);
    glow.setDepth(20);

    // Trail de cristales
    const trailInterval = this.scene.time.addEvent({
      delay: 60,
      callback: () => {
        if (!crystal.active) return;

        // Partículas de nieve
        const snowflake = this.scene.add.star(
          crystal.x + (Math.random() - 0.5) * 15,
          crystal.y + (Math.random() - 0.5) * 15,
          6, 2, 5, 0xffffff, 0.7
        );
        snowflake.setDepth(19);

        this.scene.tweens.add({
          targets: snowflake,
          alpha: 0,
          rotation: Math.PI,
          duration: 300,
          onComplete: () => snowflake.destroy()
        });

        // Pequeños cristales
        const miniCrystal = this.scene.add.polygon(
          crystal.x, crystal.y,
          [0, -4, 2, 0, 0, 4, -2, 0],
          0xaaddff, 0.6
        );
        miniCrystal.setDepth(19);

        this.scene.tweens.add({
          targets: miniCrystal,
          alpha: 0,
          scale: 0.5,
          duration: 200,
          onComplete: () => miniCrystal.destroy()
        });
      },
      repeat: Math.floor(duration / 60)
    });

    // Rotación del cristal
    this.scene.tweens.add({
      targets: crystal,
      rotation: Math.PI * 2,
      duration: duration
    });

    this.scene.tweens.add({
      targets: [crystal, glow],
      x: targetX,
      y: targetY,
      duration,
      ease: 'Linear',
      onComplete: () => {
        trailInterval.destroy();
        crystal.destroy();
        glow.destroy();
        onComplete();
      }
    });
  }

  private createIceImpact(x: number, y: number, spell: SpellDefinition): void {
    const radius = spell.radius || 30;

    // Explosión de cristales
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const crystal = this.scene.add.polygon(x, y,
        [0, -10, 5, 0, 0, 10, -5, 0],
        0x88ddff, 0.9
      );
      crystal.setRotation(angle);
      crystal.setDepth(22);

      this.scene.tweens.add({
        targets: crystal,
        x: x + Math.cos(angle) * radius,
        y: y + Math.sin(angle) * radius,
        rotation: angle + Math.PI,
        alpha: 0,
        duration: 400,
        onComplete: () => crystal.destroy()
      });
    }

    // Onda de escarcha
    const frost = this.scene.add.circle(x, y, 10);
    frost.setStrokeStyle(4, 0x88ddff, 0.8);
    frost.setFillStyle(0xaaddff, 0.3);
    frost.setDepth(20);

    this.scene.tweens.add({
      targets: frost,
      scale: radius / 10,
      alpha: 0,
      duration: 500,
      onComplete: () => frost.destroy()
    });

    // Copos de nieve
    for (let i = 0; i < 15; i++) {
      const snowX = x + (Math.random() - 0.5) * radius * 2;
      const snowY = y + (Math.random() - 0.5) * radius * 2;
      const snowflake = this.scene.add.star(snowX, snowY, 6, 2, 4, 0xffffff, 0.8);
      snowflake.setDepth(23);

      this.scene.tweens.add({
        targets: snowflake,
        y: snowY + 20,
        alpha: 0,
        rotation: Math.PI,
        duration: 600 + Math.random() * 300,
        onComplete: () => snowflake.destroy()
      });
    }
  }

  // === EFECTOS DE RAYO ===

  private createLightningCastEffect(x: number, y: number, color: number): void {
    // Chispas eléctricas
    for (let i = 0; i < 10; i++) {
      const spark = this.scene.add.circle(
        x + (Math.random() - 0.5) * 30,
        y + (Math.random() - 0.5) * 30,
        2 + Math.random() * 3,
        0xffff00, 1
      );
      spark.setDepth(22);

      this.scene.tweens.add({
        targets: spark,
        alpha: 0,
        duration: 100 + Math.random() * 150,
        onComplete: () => spark.destroy()
      });
    }

    // Arco eléctrico
    const arc = this.scene.add.graphics();
    arc.setDepth(21);
    this.drawLightningBolt(arc, x - 15, y - 15, x + 15, y + 15, 0xffff00);

    this.scene.tweens.add({
      targets: arc,
      alpha: 0,
      duration: 150,
      onComplete: () => arc.destroy()
    });
  }

  private createLightningProjectile(
    startX: number, startY: number,
    targetX: number, targetY: number,
    duration: number, spell: SpellDefinition,
    onComplete: () => void
  ): void {
    // Orbe eléctrico
    const orb = this.scene.add.circle(startX, startY, 8, 0xffff00, 1);
    orb.setDepth(22);

    const glow = this.scene.add.circle(startX, startY, 15, 0xffff00, 0.4);
    glow.setDepth(20);

    // Trail eléctrico
    const trailInterval = this.scene.time.addEvent({
      delay: 30,
      callback: () => {
        if (!orb.active) return;

        // Chispas
        for (let i = 0; i < 3; i++) {
          const spark = this.scene.add.circle(
            orb.x + (Math.random() - 0.5) * 20,
            orb.y + (Math.random() - 0.5) * 20,
            1 + Math.random() * 2,
            0xffff00, 1
          );
          spark.setDepth(23);

          this.scene.tweens.add({
            targets: spark,
            alpha: 0,
            duration: 80,
            onComplete: () => spark.destroy()
          });
        }

        // Mini rayos
        if (Math.random() > 0.6) {
          const bolt = this.scene.add.graphics();
          bolt.setDepth(21);
          const endX = orb.x + (Math.random() - 0.5) * 30;
          const endY = orb.y + (Math.random() - 0.5) * 30;
          this.drawLightningBolt(bolt, orb.x, orb.y, endX, endY, 0xffff00, 1);

          this.scene.tweens.add({
            targets: bolt,
            alpha: 0,
            duration: 100,
            onComplete: () => bolt.destroy()
          });
        }
      },
      repeat: Math.floor(duration / 30)
    });

    // Pulso del orbe
    this.scene.tweens.add({
      targets: orb,
      scale: 1.3,
      yoyo: true,
      repeat: Math.floor(duration / 100),
      duration: 50
    });

    this.scene.tweens.add({
      targets: [orb, glow],
      x: targetX,
      y: targetY,
      duration,
      ease: 'Linear',
      onComplete: () => {
        trailInterval.destroy();
        orb.destroy();
        glow.destroy();
        onComplete();
      }
    });
  }

  private createLightningImpact(x: number, y: number, spell: SpellDefinition): void {
    const radius = spell.radius || 30;

    // Flash brillante
    const flash = this.scene.add.circle(x, y, radius, 0xffffff, 0.8);
    flash.setDepth(25);

    this.scene.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 100,
      onComplete: () => flash.destroy()
    });

    // Rayos en todas direcciones
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const bolt = this.scene.add.graphics();
      bolt.setDepth(23);
      this.drawLightningBolt(
        bolt, x, y,
        x + Math.cos(angle) * radius,
        y + Math.sin(angle) * radius,
        0xffff00, 2
      );

      this.scene.tweens.add({
        targets: bolt,
        alpha: 0,
        duration: 300,
        delay: i * 30,
        onComplete: () => bolt.destroy()
      });
    }

    // Chispas
    for (let i = 0; i < 25; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * radius;
      const spark = this.scene.add.circle(
        x + Math.cos(angle) * dist * 0.5,
        y + Math.sin(angle) * dist * 0.5,
        2, 0xffff00, 1
      );
      spark.setDepth(24);

      this.scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * (radius + 30),
        y: y + Math.sin(angle) * (radius + 30),
        alpha: 0,
        duration: 200 + Math.random() * 200,
        onComplete: () => spark.destroy()
      });
    }

    // Ondas eléctricas
    for (let i = 0; i < 3; i++) {
      const ring = this.scene.add.circle(x, y, 5);
      ring.setStrokeStyle(2, 0xffff00, 0.8);
      ring.setFillStyle(0x000000, 0);
      ring.setDepth(22);

      this.scene.tweens.add({
        targets: ring,
        scale: (radius / 5) * (1 + i * 0.3),
        alpha: 0,
        duration: 300,
        delay: i * 80,
        onComplete: () => ring.destroy()
      });
    }
  }

  private drawLightningBolt(
    graphics: Phaser.GameObjects.Graphics,
    x1: number, y1: number,
    x2: number, y2: number,
    color: number,
    lineWidth: number = 2
  ): void {
    graphics.lineStyle(lineWidth, color, 1);
    graphics.beginPath();
    graphics.moveTo(x1, y1);

    const segments = 5;
    const dx = (x2 - x1) / segments;
    const dy = (y2 - y1) / segments;

    let currentX = x1;
    let currentY = y1;

    for (let i = 0; i < segments - 1; i++) {
      currentX += dx + (Math.random() - 0.5) * 15;
      currentY += dy + (Math.random() - 0.5) * 15;
      graphics.lineTo(currentX, currentY);
    }

    graphics.lineTo(x2, y2);
    graphics.strokePath();
  }

  // === EFECTOS SAGRADOS ===

  private createHolyCastEffect(x: number, y: number, color: number): void {
    // Rayos de luz
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const ray = this.scene.add.rectangle(x, y, 4, 25, 0xffffaa, 0.8);
      ray.setRotation(angle);
      ray.setOrigin(0.5, 1);
      ray.setDepth(21);

      this.scene.tweens.add({
        targets: ray,
        scaleY: 2,
        alpha: 0,
        duration: 400,
        onComplete: () => ray.destroy()
      });
    }

    // Halo
    const halo = this.scene.add.circle(x, y, 20);
    halo.setStrokeStyle(3, 0xffffaa, 0.8);
    halo.setFillStyle(0x000000, 0);
    halo.setDepth(20);

    this.scene.tweens.add({
      targets: halo,
      scale: 1.5,
      alpha: 0,
      duration: 500,
      onComplete: () => halo.destroy()
    });
  }

  private createHolyImpact(x: number, y: number, spell: SpellDefinition): void {
    const radius = spell.radius || 30;

    // Columna de luz
    const pillar = this.scene.add.rectangle(x, y - 50, 30, 100, 0xffffaa, 0.6);
    pillar.setDepth(20);

    this.scene.tweens.add({
      targets: pillar,
      scaleX: 2,
      alpha: 0,
      duration: 500,
      onComplete: () => pillar.destroy()
    });

    // Rayos de luz
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const ray = this.scene.add.rectangle(x, y, 3, radius, 0xffffaa, 0.7);
      ray.setRotation(angle);
      ray.setOrigin(0.5, 0);
      ray.setDepth(21);

      this.scene.tweens.add({
        targets: ray,
        scaleY: 1.5,
        alpha: 0,
        duration: 400,
        delay: i * 30,
        onComplete: () => ray.destroy()
      });
    }

    // Destellos
    for (let i = 0; i < 12; i++) {
      const starX = x + (Math.random() - 0.5) * radius * 2;
      const starY = y + (Math.random() - 0.5) * radius * 2;
      const star = this.scene.add.star(starX, starY, 4, 2, 5, 0xffffff, 0.9);
      star.setDepth(23);

      this.scene.tweens.add({
        targets: star,
        y: starY - 30,
        alpha: 0,
        scale: 0,
        duration: 500 + Math.random() * 300,
        onComplete: () => star.destroy()
      });
    }
  }

  // === EFECTOS ARCANOS ===

  private createArcaneCastEffect(x: number, y: number, color: number): void {
    // Runas giratorias
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const rune = this.scene.add.circle(
        x + Math.cos(angle) * 15,
        y + Math.sin(angle) * 15,
        4, 0xaa44ff, 0.8
      );
      rune.setDepth(21);

      this.scene.tweens.add({
        targets: rune,
        x: x + Math.cos(angle + Math.PI) * 25,
        y: y + Math.sin(angle + Math.PI) * 25,
        alpha: 0,
        duration: 400,
        onComplete: () => rune.destroy()
      });
    }

    // Espiral mágica
    const spiral = this.scene.add.graphics();
    spiral.setDepth(20);
    spiral.lineStyle(2, 0xaa44ff, 0.7);
    spiral.beginPath();
    for (let i = 0; i < 30; i++) {
      const r = i * 0.8;
      const a = i * 0.3;
      spiral.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    spiral.strokePath();

    this.scene.tweens.add({
      targets: spiral,
      alpha: 0,
      rotation: Math.PI,
      duration: 400,
      onComplete: () => spiral.destroy()
    });
  }

  private createArcaneProjectile(
    startX: number, startY: number,
    targetX: number, targetY: number,
    duration: number, spell: SpellDefinition,
    onComplete: () => void
  ): void {
    // Orbe arcano
    const orb = this.scene.add.circle(startX, startY, 10, 0xaa44ff, 0.9);
    orb.setDepth(22);

    // Anillo exterior
    const ring = this.scene.add.circle(startX, startY, 14);
    ring.setStrokeStyle(2, 0xdd88ff, 0.8);
    ring.setFillStyle(0x000000, 0);
    ring.setDepth(21);

    // Glow
    const glow = this.scene.add.circle(startX, startY, 20, 0x8822dd, 0.3);
    glow.setDepth(20);

    // Órbitas
    const orbiters: Phaser.GameObjects.Arc[] = [];
    for (let i = 0; i < 3; i++) {
      const orbiter = this.scene.add.circle(startX, startY, 3, 0xdd88ff, 0.8);
      orbiter.setDepth(23);
      orbiters.push(orbiter);
    }

    // Trail arcano
    let orbitAngle = 0;
    const trailInterval = this.scene.time.addEvent({
      delay: 40,
      callback: () => {
        if (!orb.active) return;

        // Actualizar órbitas
        orbitAngle += 0.3;
        orbiters.forEach((orbiter, i) => {
          const a = orbitAngle + (i * Math.PI * 2) / 3;
          orbiter.setPosition(
            orb.x + Math.cos(a) * 12,
            orb.y + Math.sin(a) * 12
          );
        });

        // Partículas mágicas
        const particle = this.scene.add.circle(
          orb.x + (Math.random() - 0.5) * 15,
          orb.y + (Math.random() - 0.5) * 15,
          2, 0xdd88ff, 0.7
        );
        particle.setDepth(19);

        this.scene.tweens.add({
          targets: particle,
          alpha: 0,
          scale: 0.3,
          duration: 200,
          onComplete: () => particle.destroy()
        });
      },
      repeat: Math.floor(duration / 40)
    });

    // Rotación del anillo
    this.scene.tweens.add({
      targets: ring,
      rotation: Math.PI * 4,
      duration
    });

    this.scene.tweens.add({
      targets: [orb, ring, glow],
      x: targetX,
      y: targetY,
      duration,
      ease: 'Linear',
      onComplete: () => {
        trailInterval.destroy();
        orb.destroy();
        ring.destroy();
        glow.destroy();
        orbiters.forEach(o => o.destroy());
        onComplete();
      }
    });
  }

  private createArcaneImpact(x: number, y: number, spell: SpellDefinition): void {
    const radius = spell.radius || 30;

    // Círculo mágico
    const circle = this.scene.add.graphics();
    circle.setDepth(20);
    circle.lineStyle(3, 0xaa44ff, 0.8);
    circle.strokeCircle(x, y, radius * 0.8);

    // Pentágono interior
    circle.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(angle) * radius * 0.5;
      const py = y + Math.sin(angle) * radius * 0.5;
      if (i === 0) circle.moveTo(px, py);
      else circle.lineTo(px, py);
    }
    circle.closePath();
    circle.strokePath();

    this.scene.tweens.add({
      targets: circle,
      alpha: 0,
      rotation: Math.PI,
      duration: 600,
      onComplete: () => circle.destroy()
    });

    // Runas que salen
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const rune = this.scene.add.circle(x, y, 5, 0xdd88ff, 0.9);
      rune.setDepth(22);

      this.scene.tweens.add({
        targets: rune,
        x: x + Math.cos(angle) * radius * 1.5,
        y: y + Math.sin(angle) * radius * 1.5,
        alpha: 0,
        rotation: Math.PI * 2,
        duration: 500,
        onComplete: () => rune.destroy()
      });
    }

    // Partículas mágicas
    for (let i = 0; i < 20; i++) {
      const px = x + (Math.random() - 0.5) * radius * 2;
      const py = y + (Math.random() - 0.5) * radius * 2;
      const particle = this.scene.add.circle(px, py, 2 + Math.random() * 2, 0xaa44ff, 0.8);
      particle.setDepth(23);

      this.scene.tweens.add({
        targets: particle,
        y: py - 30 - Math.random() * 20,
        alpha: 0,
        duration: 400 + Math.random() * 300,
        onComplete: () => particle.destroy()
      });
    }
  }

  // === EFECTOS DE NATURALEZA ===

  private createNatureCastEffect(x: number, y: number, color: number): void {
    // Hojas que giran
    for (let i = 0; i < 6; i++) {
      const leaf = this.scene.add.ellipse(
        x + (Math.random() - 0.5) * 20,
        y + (Math.random() - 0.5) * 20,
        8, 4, 0x44aa44, 0.8
      );
      leaf.setDepth(21);

      this.scene.tweens.add({
        targets: leaf,
        y: leaf.y - 30,
        rotation: Math.PI * 2,
        alpha: 0,
        duration: 500,
        onComplete: () => leaf.destroy()
      });
    }

    // Brillo verde
    const glow = this.scene.add.circle(x, y, 20, 0x44ff44, 0.4);
    glow.setDepth(20);

    this.scene.tweens.add({
      targets: glow,
      scale: 1.5,
      alpha: 0,
      duration: 400,
      onComplete: () => glow.destroy()
    });
  }

  private createNatureImpact(x: number, y: number, spell: SpellDefinition): void {
    const radius = spell.radius || 30;

    // Onda de naturaleza
    const wave = this.scene.add.circle(x, y, 10);
    wave.setStrokeStyle(4, 0x44aa44, 0.8);
    wave.setFillStyle(0x88ff88, 0.3);
    wave.setDepth(20);

    this.scene.tweens.add({
      targets: wave,
      scale: radius / 10,
      alpha: 0,
      duration: 500,
      onComplete: () => wave.destroy()
    });

    // Hojas volando
    for (let i = 0; i < 15; i++) {
      const angle = Math.random() * Math.PI * 2;
      const leaf = this.scene.add.ellipse(x, y, 6, 3, 0x44aa44, 0.8);
      leaf.setDepth(22);

      this.scene.tweens.add({
        targets: leaf,
        x: x + Math.cos(angle) * radius * 1.5,
        y: y + Math.sin(angle) * radius * 1.5 - 20,
        rotation: Math.PI * 3,
        alpha: 0,
        duration: 600 + Math.random() * 300,
        onComplete: () => leaf.destroy()
      });
    }

    // Partículas de polen
    for (let i = 0; i < 10; i++) {
      const particle = this.scene.add.circle(
        x + (Math.random() - 0.5) * radius,
        y + (Math.random() - 0.5) * radius,
        2, 0xffffaa, 0.8
      );
      particle.setDepth(23);

      this.scene.tweens.add({
        targets: particle,
        y: particle.y - 40,
        alpha: 0,
        duration: 800,
        onComplete: () => particle.destroy()
      });
    }
  }

  // === EFECTOS OSCUROS ===

  private createDarkCastEffect(x: number, y: number, color: number): void {
    // Sombras que se expanden
    for (let i = 0; i < 5; i++) {
      const shadow = this.scene.add.circle(
        x + (Math.random() - 0.5) * 20,
        y + (Math.random() - 0.5) * 20,
        8, 0x440066, 0.7
      );
      shadow.setDepth(20);

      this.scene.tweens.add({
        targets: shadow,
        scale: 2,
        alpha: 0,
        duration: 400,
        onComplete: () => shadow.destroy()
      });
    }

    // Niebla oscura
    const mist = this.scene.add.circle(x, y, 25, 0x220033, 0.5);
    mist.setDepth(19);

    this.scene.tweens.add({
      targets: mist,
      scale: 1.5,
      alpha: 0,
      duration: 500,
      onComplete: () => mist.destroy()
    });
  }

  private createDarkImpact(x: number, y: number, spell: SpellDefinition): void {
    const radius = spell.radius || 30;

    // Vórtice oscuro
    const vortex = this.scene.add.graphics();
    vortex.setDepth(20);

    for (let i = 0; i < 3; i++) {
      vortex.lineStyle(3 - i, 0x660088, 0.8 - i * 0.2);
      vortex.strokeCircle(x, y, radius * (0.5 + i * 0.25));
    }

    this.scene.tweens.add({
      targets: vortex,
      rotation: -Math.PI * 2,
      alpha: 0,
      duration: 600,
      onComplete: () => vortex.destroy()
    });

    // Tentáculos de sombra
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const tendril = this.scene.add.graphics();
      tendril.setDepth(21);
      tendril.lineStyle(4, 0x440066, 0.8);
      tendril.beginPath();
      tendril.moveTo(x, y);

      const endX = x + Math.cos(angle) * radius;
      const endY = y + Math.sin(angle) * radius;
      const midX = (x + endX) / 2 + Math.sin(angle) * 15;
      const midY = (y + endY) / 2 - Math.cos(angle) * 15;

      tendril.lineTo(midX, midY);
      tendril.lineTo(endX, endY);
      tendril.strokePath();

      this.scene.tweens.add({
        targets: tendril,
        alpha: 0,
        duration: 400,
        delay: i * 50,
        onComplete: () => tendril.destroy()
      });
    }

    // Partículas oscuras
    for (let i = 0; i < 15; i++) {
      const px = x + (Math.random() - 0.5) * radius * 2;
      const py = y + (Math.random() - 0.5) * radius * 2;
      const particle = this.scene.add.circle(px, py, 3, 0x660088, 0.7);
      particle.setDepth(22);

      this.scene.tweens.add({
        targets: particle,
        x: x,
        y: y,
        alpha: 0,
        scale: 0,
        duration: 400,
        onComplete: () => particle.destroy()
      });
    }
  }

  // === EFECTOS GENÉRICOS ===

  private createGenericCastEffect(x: number, y: number, color: number): void {
    const glow = this.scene.add.circle(x, y, 20, color, 0.6);
    glow.setDepth(20);

    this.scene.tweens.add({
      targets: glow,
      scale: 1.5,
      alpha: 0,
      duration: 300,
      onComplete: () => glow.destroy()
    });
  }

  private createGenericProjectile(
    startX: number, startY: number,
    targetX: number, targetY: number,
    duration: number, spell: SpellDefinition,
    onComplete: () => void
  ): void {
    const projectile = this.scene.add.circle(startX, startY, 10, spell.effectColor);
    projectile.setDepth(22);

    const glow = this.scene.add.circle(startX, startY, 15, spell.effectColor, 0.4);
    glow.setDepth(20);

    this.scene.tweens.add({
      targets: [projectile, glow],
      x: targetX,
      y: targetY,
      duration,
      ease: 'Linear',
      onComplete: () => {
        projectile.destroy();
        glow.destroy();
        onComplete();
      }
    });
  }

  private createGenericImpact(x: number, y: number, spell: SpellDefinition): void {
    const radius = spell.radius || 30;

    const impact = this.scene.add.circle(x, y, radius * 0.5, spell.effectColor, 0.7);
    impact.setDepth(20);

    this.scene.tweens.add({
      targets: impact,
      scale: 2,
      alpha: 0,
      duration: 400,
      onComplete: () => impact.destroy()
    });

    // Partículas
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const particle = this.scene.add.circle(x, y, 4, spell.effectColor);
      particle.setDepth(21);

      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * radius,
        y: y + Math.sin(angle) * radius,
        alpha: 0,
        duration: 300,
        onComplete: () => particle.destroy()
      });
    }
  }
}
