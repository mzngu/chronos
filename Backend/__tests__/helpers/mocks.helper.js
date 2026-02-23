/*
 *  Fichier centralisé pour tous les mocks utilisés dans les tests
 */

// ==================== BCRYPT MOCK ====================
jest.mock("bcrypt", () => ({
  compare: jest.fn((password, hash) => {
    // Simule la comparaison de mot de passe
    // Pour le test, on accepte "correctpassword" comme valide pour john@example.com
    if (password === "correctpassword") {
      return Promise.resolve(true);
    }
    return Promise.resolve(false);
  }),
  hash: jest.fn((password, saltRounds) => {
    return Promise.resolve(`hashed_${password}`);
  }),
}));

// ==================== DATABASE MOCK ====================
jest.mock("../../src/config/database", () => ({
  authenticate: jest.fn(() => Promise.resolve()),
  sync: jest.fn(() => Promise.resolve()),
  define: jest.fn(() => ({})),
  Sequelize: {
    Op: {
      not: Symbol.for("Sequelize.Op.not"),
    },
  },
  query: jest.fn((sql, options) => {
    // Mock pour Get_All_Users_From_Team
    if (sql.includes("Get_All_Users_From_Team")) {
      const teamId = options?.replacements?.teamId;
      if (teamId == 1) {
        return Promise.resolve([
          {
            id: 1,
            first_name: "John",
            last_name: "Doe",
            email: "john@example.com",
            team_id: 1,
          },
        ]);
      }
      return Promise.resolve([]);
    }
    // Mock pour User_Is_Active
    if (sql.includes("User_Is_Active")) {
      const userId = options?.replacements?.userId;
      if (userId == 1) {
        return Promise.resolve([{ user_is_active: true }]);
      }
      if (userId == 999) {
        // User doesn't exist - return empty result
        return Promise.resolve([]);
      }
      return Promise.resolve([{ user_is_active: false }]);
    }

    //Mock pour Get_Unapproved_Managers
    if (sql.includes("Get_Unapproved_Managers")) {
      return Promise.resolve([
        {
          id: 1,
          first_name: "Jane",
          last_name: "Smith",
          email: "jane@example.com",
          team_id: 1,
          role: "manager",
          is_approved: false,
        },
      ]);
    }

    //Mock pour Get_User_KPI
    if (sql.includes("Get_User_KPI")) {
      const userId = options?.replacements?.userId;
      if (userId == 1) {
        return Promise.resolve([{ kpi: 100 }]);
      }
      if (userId == 999) {
        // User doesn't exist - return empty result
        return Promise.resolve([]);
      }
      return Promise.resolve([{ kpi: 50 }]);
    }

    // Mock pour Create_Clock_In
    if (sql.includes("Create_Clock_In")) {
      const userId = options?.replacements?.userId;
      if (!userId) {
        return Promise.resolve([{ create_clock_in: false }]);
      }
      if (userId == 2) {
        // Success path
        return Promise.resolve([{ create_clock_in: true }]);
      }
      // Default: impossible / not found
      return Promise.resolve([{ create_clock_in: false }]);
    }

    // Mock pour Add_Clock_Out
    if (sql.includes("Add_Clock_Out")) {
      const userId = options?.replacements?.userId;
      if (userId == 2) {
        return Promise.resolve([{ add_clock_out: true }]);
      }
      return Promise.resolve([{ add_clock_out: false }]);
    }

    return Promise.resolve([]);
  }),
}));

// ==================== TEAMS MOCK ====================
// Mock team object modifiable pour les tests PUT et DELETE
const mockManagerUser = {
  id: 1,
  first_name: "Manager",
  last_name: "Name",
  email: "manager@example.com",
  toJSON: function () {
    return {
      id: this.id,
      first_name: this.first_name,
      last_name: this.last_name,
      email: this.email,
    };
  },
};

const mockTeamObject = {
  id: 1,
  name: "Mock Team",
  description: "Mock Description",
  manager_id: 1,
  manager: mockManagerUser,
  toJSON: function () {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      manager_id: this.manager_id,
      manager: this.manager ? this.manager.toJSON() : null,
    };
  },
  update: jest.fn(async function (data) {
    // Update the properties directly on the mockTeamObject
    if (data.name !== undefined) mockTeamObject.name = data.name;
    if (data.description !== undefined)
      mockTeamObject.description = data.description;
    if (data.manager_id !== undefined)
      mockTeamObject.manager_id = data.manager_id;
    return mockTeamObject;
  }),
  destroy: jest.fn().mockResolvedValue(true),
};

jest.mock("../../src/models/Teams", () => ({
  findAll: jest.fn(() =>
    Promise.resolve([
      {
        id: 1,
        name: "Mock Team",
        description: "Mock Description",
        manager_id: 1,
        manager: mockManagerUser,
        toJSON: function () {
          return {
            id: this.id,
            name: this.name,
            description: this.description,
            manager_id: this.manager_id,
            manager: this.manager ? this.manager.toJSON() : null,
          };
        },
      },
    ])
  ),
  findByPk: jest.fn((id) => {
    if (id == 1) {
      // Always return the same mockTeamObject instance to ensure update mock is tracked
      return Promise.resolve(mockTeamObject);
    }
    return Promise.resolve(null);
  }),
  // Utilisé par createTeam pour vérifier l'unicité du nom
  findOne: jest.fn((options) => {
    const name = options?.where?.name;
    // Simule qu'aucune équipe n'existe avec ce nom par défaut
    // Retournez un objet pour simuler un doublon si nécessaire dans un test spécifique
    if (name === "Existing Team Name") {
      return Promise.resolve({
        id: 2,
        name: "Existing Team Name",
        manager_id: 3,
        description: "another existing team",
      });
    }
    return Promise.resolve(null);
  }),
  create: jest.fn((data) => Promise.resolve({ id: 2, ...data })),
  destroy: jest.fn((options) => {
    if (options?.where?.id == 1) {
      return Promise.resolve(1); // Simule la suppression réussie
    }
    return Promise.resolve(0); // Simule la non-suppression (équipe non trouvée)
  }),
  belongsTo: jest.fn(),
  hasMany: jest.fn(),
}));

// ==================== USERS MOCK ====================
// Mock user object modifiable pour les tests PUT et DELETE
const mockUserObject = {
  id: 1,
  first_name: "Mock",
  last_name: "User",
  email: "mock.user@example.com",
  password_hash: "hashed_mockpassword",
  role: "user",
  is_active: true,
  expected_clock_in: "09:00:00",
  expected_clock_out: "17:00:00",
  toJSON: function () {
    return {
      id: this.id,
      first_name: this.first_name,
      last_name: this.last_name,
      email: this.email,
      role: this.role,
      is_active: this.is_active,
      expected_clock_in: this.expected_clock_in,
      expected_clock_out: this.expected_clock_out,
    };
  },
  update: jest.fn(function (data) {
    // Simule la mise à jour en modifiant l'objet
    Object.assign(this, data);
    return Promise.resolve(this);
  }),
  destroy: jest.fn().mockResolvedValue(true),
};

// ==================== USERS MOCK ====================
jest.mock("../../src/models/Users", () => ({
  findAll: jest.fn(() =>
    Promise.resolve([
      {
        id: 1,
        first_name: "Mock",
        last_name: "User",
        email: "mock.user@example.com",
        team_id: 1,
      },
    ])
  ),
  findByPk: jest.fn((id) => {
    if (id == 1) {
      return Promise.resolve(mockUserObject);
    }
    return Promise.resolve(null);
  }),
  findOne: jest.fn((options) => {
    // Simule la recherche d'un utilisateur existant par email
    if (options?.where?.email === "john@example.com") {
      return Promise.resolve({
        id: 2,
        first_name: "John",
        last_name: "Doe",
        email: "john@example.com",
        password_hash: "hashed_correctpassword", // Hash simulé
        team_id: 1,
        role: "user",
        is_active: true,
      });
    }
    // Retourne null pour les nouveaux emails (pas encore utilisés)
    return Promise.resolve(null);
  }),
  count: jest.fn((options) => {
    // Mock count for clocked-in users
    if (options?.where?.team_id === 1) {
      return Promise.resolve(1); // 1 user clocked in
    }
    return Promise.resolve(0);
  }),
  destroy: jest.fn((options) => {
    if (options?.where?.id == 1) {
      return Promise.resolve(1); // Simule la suppression réussie
    }
    return Promise.resolve(0); // Simule la non-suppression (équipe non trouvée)
  }),
  create: jest.fn((data) => Promise.resolve({ id: 2, ...data })),
  belongsTo: jest.fn(),
  hasMany: jest.fn(),
}));

// ==================== CLOCKS MOCK ====================
jest.mock("../../src/models/Clocks", () => ({
  findAll: jest.fn(() =>
    Promise.resolve([
      {
        id: 1,
        date: "2024-01-01",
        clock_in: "09:00:00",
        clock_out: "17:00:00",
        user_id: 1,
      },
    ])
  ),
  findByPk: jest.fn((id) => {
    if (id == 1) {
      return Promise.resolve({
        id: 1,
        date: "2024-01-01",
        clock_in: "09:00:00",
        clock_out: "17:00:00",
        user_id: 1,
        destroy: jest.fn().mockResolvedValue(true),
      });
    }
    return Promise.resolve(null);
  }),
  findOne: jest.fn((options) => {
    if (options?.where.user_id === 1 && options?.where.date === "2024-01-01") {
      return Promise.resolve({
        id: 1,
        date: "2024-01-01",
        clock_in: "09:00:00",
        clock_out: "17:00:00",
        user_id: 1,
      });
    }
    return Promise.resolve(null);
  }),
  create: jest.fn((data) => Promise.resolve({ id: 2, ...data })),
  destroy: jest.fn((options) => {
    if (options?.where?.id == 1) {
      return Promise.resolve(1); // Simule la suppression réussie
    }
    return Promise.resolve(0); // Simule la non-suppression (clock non trouvé)
  }),
  belongsTo: jest.fn(),
  hasMany: jest.fn(),
}));

// ==================== EXPORT DES MOCKS ====================
// Exporter les fonctions utilitaires pour les tests
module.exports = {
  get mockTeamObject() {
    return mockTeamObject;
  },
  get mockUserObject() {
    return mockUserObject;
  },
  // Fonction utilitaire pour réinitialiser tous les mocks
  resetAllMocks: () => {
    jest.clearAllMocks();
  },

  // Fonction pour réinitialiser le mockObject
  resetMockTeamObject: () => {
    mockTeamObject.name = "Mock Team";
    mockTeamObject.description = "Mock Description";
    mockTeamObject.manager_id = 1;
    // Reset the update mock function
    mockTeamObject.update.mockClear();
  },
  resetMockUserObject: () => {
    mockUserObject.first_name = "Mock";
    mockUserObject.last_name = "User";
    mockUserObject.email = "mock.user@example.com";
    mockUserObject.password = "mockpassword";
    mockUserObject.role = "user";
    mockUserObject.is_active = true;
    mockUserObject.expected_clock_in = "09:00:00";
    mockUserObject.expected_clock_out = "17:00:00";
    if (mockUserObject.update.mockClear) {
      mockUserObject.update.mockClear();
    }
  },
};
