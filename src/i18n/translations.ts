/**
 * Sistema de internacionalización (i18n)
 * Soporta: Español (es), English (en), Português (pt)
 */

export type SupportedLocale = 'es' | 'en' | 'pt';

export interface GameTranslations {
  // UI General
  ui: {
    play: string;
    loading: string;
    connecting: string;
    disconnected: string;
    reconnecting: string;
    settings: string;
    logout: string;
    cancel: string;
    confirm: string;
    close: string;
    yes: string;
    no: string;
  };
  // Auth
  auth: {
    login: string;
    register: string;
    username: string;
    password: string;
    confirmPassword: string;
    email: string;
    forgotPassword: string;
    noAccount: string;
    hasAccount: string;
    loginError: string;
    registerError: string;
    invalidCredentials: string;
    userExists: string;
    passwordMismatch: string;
    restoringSession: string;
  };
  // Character
  character: {
    selectCharacter: string;
    createCharacter: string;
    deleteCharacter: string;
    characterName: string;
    selectClass: string;
    enterWorld: string;
    emptySlot: string;
    level: string;
    confirmDelete: string;
    nameTooShort: string;
    nameTooLong: string;
    invalidName: string;
  };
  // Classes
  classes: {
    warrior: string;
    mage: string;
    paladin: string;
    cleric: string;
    assassin: string;
    bard: string;
    druid: string;
    archer: string;
  };
  classDescriptions: {
    warrior: string;
    mage: string;
    paladin: string;
    cleric: string;
    assassin: string;
    bard: string;
    druid: string;
    archer: string;
  };
  // Stats
  stats: {
    hp: string;
    mana: string;
    stamina: string;
    hunger: string;
    thirst: string;
    strength: string;
    agility: string;
    intelligence: string;
    constitution: string;
    experience: string;
    gold: string;
  };
  // Combat
  combat: {
    attack: string;
    defend: string;
    dodge: string;
    critical: string;
    miss: string;
    killed: string;
    killedBy: string;
    youDied: string;
    respawn: string;
    pvpEnabled: string;
    pvpDisabled: string;
    criminal: string;
    safeZone: string;
  };
  // Spells
  spells: {
    cast: string;
    notEnoughMana: string;
    onCooldown: string;
    outOfRange: string;
    invalidTarget: string;
    spellBook: string;
  };
  // Inventory
  inventory: {
    title: string;
    use: string;
    drop: string;
    equip: string;
    unequip: string;
    quantity: string;
    weight: string;
    full: string;
  };
  // Chat
  chat: {
    placeholder: string;
    global: string;
    whisper: string;
    party: string;
    guild: string;
    system: string;
  };
  // Map
  map: {
    position: string;
    mapName: string;
    dangerLevel: string;
    safeZone: string;
  };
  // Notifications
  notifications: {
    levelUp: string;
    itemPickup: string;
    questComplete: string;
    newSpell: string;
    connected: string;
    playerJoined: string;
    playerLeft: string;
  };
  // Errors
  errors: {
    connectionFailed: string;
    serverError: string;
    timeout: string;
    invalidAction: string;
  };
}

const translations: Record<SupportedLocale, GameTranslations> = {
  es: {
    ui: {
      play: 'Jugar',
      loading: 'Cargando...',
      connecting: 'Conectando...',
      disconnected: 'Desconectado',
      reconnecting: 'Reconectando...',
      settings: 'Configuración',
      logout: 'Cerrar Sesión',
      cancel: 'Cancelar',
      confirm: 'Confirmar',
      close: 'Cerrar',
      yes: 'Sí',
      no: 'No',
    },
    auth: {
      login: 'Iniciar Sesión',
      register: 'Registrarse',
      username: 'Usuario',
      password: 'Contraseña',
      confirmPassword: 'Confirmar Contraseña',
      email: 'Correo Electrónico',
      forgotPassword: '¿Olvidaste tu contraseña?',
      noAccount: '¿No tienes cuenta?',
      hasAccount: '¿Ya tienes cuenta?',
      loginError: 'Error al iniciar sesión',
      registerError: 'Error al registrarse',
      invalidCredentials: 'Usuario o contraseña incorrectos',
      userExists: 'El usuario ya existe',
      passwordMismatch: 'Las contraseñas no coinciden',
      restoringSession: 'Restaurando sesión...',
    },
    character: {
      selectCharacter: 'Seleccionar Personaje',
      createCharacter: 'Crear Personaje',
      deleteCharacter: 'Eliminar Personaje',
      characterName: 'Nombre del Personaje',
      selectClass: 'Seleccionar Clase',
      enterWorld: 'Entrar al Mundo',
      emptySlot: 'Slot Vacío',
      level: 'Nivel',
      confirmDelete: '¿Estás seguro de eliminar este personaje?',
      nameTooShort: 'Nombre muy corto (mínimo 3 caracteres)',
      nameTooLong: 'Nombre muy largo (máximo 15 caracteres)',
      invalidName: 'Solo letras y números permitidos',
    },
    classes: {
      warrior: 'Guerrero',
      mage: 'Mago',
      paladin: 'Paladín',
      cleric: 'Clérigo',
      assassin: 'Asesino',
      bard: 'Bardo',
      druid: 'Druida',
      archer: 'Arquero',
    },
    classDescriptions: {
      warrior: 'Maestro del combate cuerpo a cuerpo. Alta resistencia y daño físico.',
      mage: 'Dominador de las artes arcanas. Poderosos hechizos destructivos.',
      paladin: 'Guerrero sagrado. Equilibrio entre combate y magia curativa.',
      cleric: 'Servidor de los dioses. Especialista en curación y protección.',
      assassin: 'Sombra mortal. Ataques críticos y sigilo.',
      bard: 'Artista versátil. Buffs y debuffs a través de la música.',
      druid: 'Guardián de la naturaleza. Magia elemental y transformaciones.',
      archer: 'Tirador experto. Ataques a distancia precisos.',
    },
    stats: {
      hp: 'Vida',
      mana: 'Maná',
      stamina: 'Energía',
      hunger: 'Hambre',
      thirst: 'Sed',
      strength: 'Fuerza',
      agility: 'Agilidad',
      intelligence: 'Inteligencia',
      constitution: 'Constitución',
      experience: 'Experiencia',
      gold: 'Oro',
    },
    combat: {
      attack: 'Atacar',
      defend: 'Defender',
      dodge: '¡Esquivado!',
      critical: '¡Crítico!',
      miss: '¡Fallaste!',
      killed: 'Has matado a',
      killedBy: 'Has sido matado por',
      youDied: '¡Has muerto!',
      respawn: 'Reaparecer',
      pvpEnabled: 'PvP Activado',
      pvpDisabled: 'PvP Desactivado',
      criminal: 'Criminal',
      safeZone: 'Zona Segura',
    },
    spells: {
      cast: 'Lanzar',
      notEnoughMana: 'No tienes suficiente maná',
      onCooldown: 'Hechizo en enfriamiento',
      outOfRange: 'Fuera de alcance',
      invalidTarget: 'Objetivo inválido',
      spellBook: 'Libro de Hechizos',
    },
    inventory: {
      title: 'Inventario',
      use: 'Usar',
      drop: 'Tirar',
      equip: 'Equipar',
      unequip: 'Desequipar',
      quantity: 'Cantidad',
      weight: 'Peso',
      full: 'Inventario lleno',
    },
    chat: {
      placeholder: 'Escribe un mensaje...',
      global: 'Global',
      whisper: 'Susurro',
      party: 'Grupo',
      guild: 'Clan',
      system: 'Sistema',
    },
    map: {
      position: 'Posición',
      mapName: 'Mapa',
      dangerLevel: 'Nivel de Peligro',
      safeZone: 'Zona Segura',
    },
    notifications: {
      levelUp: '¡Subiste al nivel {level}!',
      itemPickup: 'Recogiste {item}',
      questComplete: '¡Misión completada!',
      newSpell: '¡Aprendiste {spell}!',
      connected: 'Conectado al servidor',
      playerJoined: '{player} entró al mundo',
      playerLeft: '{player} salió del mundo',
    },
    errors: {
      connectionFailed: 'Error de conexión',
      serverError: 'Error del servidor',
      timeout: 'Tiempo de espera agotado',
      invalidAction: 'Acción inválida',
    },
  },

  en: {
    ui: {
      play: 'Play',
      loading: 'Loading...',
      connecting: 'Connecting...',
      disconnected: 'Disconnected',
      reconnecting: 'Reconnecting...',
      settings: 'Settings',
      logout: 'Logout',
      cancel: 'Cancel',
      confirm: 'Confirm',
      close: 'Close',
      yes: 'Yes',
      no: 'No',
    },
    auth: {
      login: 'Login',
      register: 'Register',
      username: 'Username',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      email: 'Email',
      forgotPassword: 'Forgot password?',
      noAccount: "Don't have an account?",
      hasAccount: 'Already have an account?',
      loginError: 'Login error',
      registerError: 'Registration error',
      invalidCredentials: 'Invalid username or password',
      userExists: 'User already exists',
      passwordMismatch: 'Passwords do not match',
      restoringSession: 'Restoring session...',
    },
    character: {
      selectCharacter: 'Select Character',
      createCharacter: 'Create Character',
      deleteCharacter: 'Delete Character',
      characterName: 'Character Name',
      selectClass: 'Select Class',
      enterWorld: 'Enter World',
      emptySlot: 'Empty Slot',
      level: 'Level',
      confirmDelete: 'Are you sure you want to delete this character?',
      nameTooShort: 'Name too short (minimum 3 characters)',
      nameTooLong: 'Name too long (maximum 15 characters)',
      invalidName: 'Only letters and numbers allowed',
    },
    classes: {
      warrior: 'Warrior',
      mage: 'Mage',
      paladin: 'Paladin',
      cleric: 'Cleric',
      assassin: 'Assassin',
      bard: 'Bard',
      druid: 'Druid',
      archer: 'Archer',
    },
    classDescriptions: {
      warrior: 'Master of melee combat. High resistance and physical damage.',
      mage: 'Wielder of arcane arts. Powerful destructive spells.',
      paladin: 'Holy warrior. Balance between combat and healing magic.',
      cleric: 'Servant of the gods. Specialist in healing and protection.',
      assassin: 'Deadly shadow. Critical attacks and stealth.',
      bard: 'Versatile artist. Buffs and debuffs through music.',
      druid: 'Guardian of nature. Elemental magic and transformations.',
      archer: 'Expert marksman. Precise ranged attacks.',
    },
    stats: {
      hp: 'Health',
      mana: 'Mana',
      stamina: 'Stamina',
      hunger: 'Hunger',
      thirst: 'Thirst',
      strength: 'Strength',
      agility: 'Agility',
      intelligence: 'Intelligence',
      constitution: 'Constitution',
      experience: 'Experience',
      gold: 'Gold',
    },
    combat: {
      attack: 'Attack',
      defend: 'Defend',
      dodge: 'Dodged!',
      critical: 'Critical!',
      miss: 'Missed!',
      killed: 'You killed',
      killedBy: 'You were killed by',
      youDied: 'You died!',
      respawn: 'Respawn',
      pvpEnabled: 'PvP Enabled',
      pvpDisabled: 'PvP Disabled',
      criminal: 'Criminal',
      safeZone: 'Safe Zone',
    },
    spells: {
      cast: 'Cast',
      notEnoughMana: "You don't have enough mana",
      onCooldown: 'Spell on cooldown',
      outOfRange: 'Out of range',
      invalidTarget: 'Invalid target',
      spellBook: 'Spell Book',
    },
    inventory: {
      title: 'Inventory',
      use: 'Use',
      drop: 'Drop',
      equip: 'Equip',
      unequip: 'Unequip',
      quantity: 'Quantity',
      weight: 'Weight',
      full: 'Inventory full',
    },
    chat: {
      placeholder: 'Type a message...',
      global: 'Global',
      whisper: 'Whisper',
      party: 'Party',
      guild: 'Guild',
      system: 'System',
    },
    map: {
      position: 'Position',
      mapName: 'Map',
      dangerLevel: 'Danger Level',
      safeZone: 'Safe Zone',
    },
    notifications: {
      levelUp: 'You reached level {level}!',
      itemPickup: 'Picked up {item}',
      questComplete: 'Quest completed!',
      newSpell: 'Learned {spell}!',
      connected: 'Connected to server',
      playerJoined: '{player} joined the world',
      playerLeft: '{player} left the world',
    },
    errors: {
      connectionFailed: 'Connection failed',
      serverError: 'Server error',
      timeout: 'Request timed out',
      invalidAction: 'Invalid action',
    },
  },

  pt: {
    ui: {
      play: 'Jogar',
      loading: 'Carregando...',
      connecting: 'Conectando...',
      disconnected: 'Desconectado',
      reconnecting: 'Reconectando...',
      settings: 'Configurações',
      logout: 'Sair',
      cancel: 'Cancelar',
      confirm: 'Confirmar',
      close: 'Fechar',
      yes: 'Sim',
      no: 'Não',
    },
    auth: {
      login: 'Entrar',
      register: 'Registrar',
      username: 'Usuário',
      password: 'Senha',
      confirmPassword: 'Confirmar Senha',
      email: 'E-mail',
      forgotPassword: 'Esqueceu a senha?',
      noAccount: 'Não tem conta?',
      hasAccount: 'Já tem conta?',
      loginError: 'Erro ao entrar',
      registerError: 'Erro ao registrar',
      invalidCredentials: 'Usuário ou senha incorretos',
      userExists: 'Usuário já existe',
      passwordMismatch: 'As senhas não coincidem',
      restoringSession: 'Restaurando sessão...',
    },
    character: {
      selectCharacter: 'Selecionar Personagem',
      createCharacter: 'Criar Personagem',
      deleteCharacter: 'Excluir Personagem',
      characterName: 'Nome do Personagem',
      selectClass: 'Selecionar Classe',
      enterWorld: 'Entrar no Mundo',
      emptySlot: 'Slot Vazio',
      level: 'Nível',
      confirmDelete: 'Tem certeza que deseja excluir este personagem?',
      nameTooShort: 'Nome muito curto (mínimo 3 caracteres)',
      nameTooLong: 'Nome muito longo (máximo 15 caracteres)',
      invalidName: 'Apenas letras e números permitidos',
    },
    classes: {
      warrior: 'Guerreiro',
      mage: 'Mago',
      paladin: 'Paladino',
      cleric: 'Clérigo',
      assassin: 'Assassino',
      bard: 'Bardo',
      druid: 'Druida',
      archer: 'Arqueiro',
    },
    classDescriptions: {
      warrior: 'Mestre do combate corpo a corpo. Alta resistência e dano físico.',
      mage: 'Dominador das artes arcanas. Feitiços destrutivos poderosos.',
      paladin: 'Guerreiro sagrado. Equilíbrio entre combate e magia curativa.',
      cleric: 'Servo dos deuses. Especialista em cura e proteção.',
      assassin: 'Sombra mortal. Ataques críticos e furtividade.',
      bard: 'Artista versátil. Buffs e debuffs através da música.',
      druid: 'Guardião da natureza. Magia elemental e transformações.',
      archer: 'Atirador especialista. Ataques à distância precisos.',
    },
    stats: {
      hp: 'Vida',
      mana: 'Mana',
      stamina: 'Energia',
      hunger: 'Fome',
      thirst: 'Sede',
      strength: 'Força',
      agility: 'Agilidade',
      intelligence: 'Inteligência',
      constitution: 'Constituição',
      experience: 'Experiência',
      gold: 'Ouro',
    },
    combat: {
      attack: 'Atacar',
      defend: 'Defender',
      dodge: 'Esquivou!',
      critical: 'Crítico!',
      miss: 'Errou!',
      killed: 'Você matou',
      killedBy: 'Você foi morto por',
      youDied: 'Você morreu!',
      respawn: 'Renascer',
      pvpEnabled: 'PvP Ativado',
      pvpDisabled: 'PvP Desativado',
      criminal: 'Criminoso',
      safeZone: 'Zona Segura',
    },
    spells: {
      cast: 'Lançar',
      notEnoughMana: 'Você não tem mana suficiente',
      onCooldown: 'Feitiço em recarga',
      outOfRange: 'Fora de alcance',
      invalidTarget: 'Alvo inválido',
      spellBook: 'Livro de Feitiços',
    },
    inventory: {
      title: 'Inventário',
      use: 'Usar',
      drop: 'Largar',
      equip: 'Equipar',
      unequip: 'Desequipar',
      quantity: 'Quantidade',
      weight: 'Peso',
      full: 'Inventário cheio',
    },
    chat: {
      placeholder: 'Digite uma mensagem...',
      global: 'Global',
      whisper: 'Sussurro',
      party: 'Grupo',
      guild: 'Guilda',
      system: 'Sistema',
    },
    map: {
      position: 'Posição',
      mapName: 'Mapa',
      dangerLevel: 'Nível de Perigo',
      safeZone: 'Zona Segura',
    },
    notifications: {
      levelUp: 'Você alcançou o nível {level}!',
      itemPickup: 'Pegou {item}',
      questComplete: 'Missão completada!',
      newSpell: 'Aprendeu {spell}!',
      connected: 'Conectado ao servidor',
      playerJoined: '{player} entrou no mundo',
      playerLeft: '{player} saiu do mundo',
    },
    errors: {
      connectionFailed: 'Falha na conexão',
      serverError: 'Erro do servidor',
      timeout: 'Tempo esgotado',
      invalidAction: 'Ação inválida',
    },
  },
};

// Detectar idioma del navegador
export function detectBrowserLocale(): SupportedLocale {
  const browserLang = navigator.language.split('-')[0].toLowerCase();

  if (browserLang === 'es') return 'es';
  if (browserLang === 'pt') return 'pt';
  return 'en'; // Default to English
}

// Obtener traducciones para un idioma
export function getTranslations(locale?: SupportedLocale): GameTranslations {
  const lang = locale || detectBrowserLocale();
  return translations[lang] || translations['en'];
}

// Clase singleton para manejar i18n en el juego
class I18nManager {
  private currentLocale: SupportedLocale;
  private translations: GameTranslations;

  constructor() {
    this.currentLocale = detectBrowserLocale();
    this.translations = translations[this.currentLocale];
  }

  setLocale(locale: SupportedLocale): void {
    this.currentLocale = locale;
    this.translations = translations[locale];
  }

  getLocale(): SupportedLocale {
    return this.currentLocale;
  }

  t(key: string, params?: Record<string, string | number>): string {
    const keys = key.split('.');
    let value: unknown = this.translations;

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = (value as Record<string, unknown>)[k];
      } else {
        return key; // Return key if not found
      }
    }

    if (typeof value !== 'string') {
      return key;
    }

    // Replace parameters
    if (params) {
      let result = value;
      for (const [param, val] of Object.entries(params)) {
        result = result.replace(`{${param}}`, String(val));
      }
      return result;
    }

    return value;
  }

  // Shortcuts for common translations
  get ui() { return this.translations.ui; }
  get auth() { return this.translations.auth; }
  get character() { return this.translations.character; }
  get classes() { return this.translations.classes; }
  get classDescriptions() { return this.translations.classDescriptions; }
  get stats() { return this.translations.stats; }
  get combat() { return this.translations.combat; }
  get spells() { return this.translations.spells; }
  get inventory() { return this.translations.inventory; }
  get chat() { return this.translations.chat; }
  get map() { return this.translations.map; }
  get notifications() { return this.translations.notifications; }
  get errors() { return this.translations.errors; }
}

// Singleton instance
export const i18n = new I18nManager();

export default translations;
