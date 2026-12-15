import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import {
  decryptGlucoseValue,
  encryptGlucoseValue,
} from "@/lib/patient/glucose-crypto";

function createClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter }).$extends({
    // G3: o valor da glicose é gravado cifrado (AES-256-GCM) e devolvido
    // como número em toda leitura, inclusive em relações aninhadas. Nenhuma
    // consulta filtra, ordena ou agrega pelo valor no banco; esses cálculos
    // são feitos na aplicação. A data da medição continua legível porque é
    // usada para ordenar o histórico e buscar períodos.
    result: {
      glucoseRecord: {
        valueMgdl: {
          needs: { valueMgdl: true },
          compute: (record) => decryptGlucoseValue(record.valueMgdl),
        },
      },
    },
    query: {
      glucoseRecord: {
        async create({ args, query }) {
          args.data.valueMgdl = encryptGlucoseValue(args.data.valueMgdl);
          return query(args);
        },
        async update({ args, query }) {
          if (typeof args.data.valueMgdl === "string") {
            args.data.valueMgdl = encryptGlucoseValue(args.data.valueMgdl);
          }
          return query(args);
        },
      },
    },
  });
}

type DbClient = ReturnType<typeof createClient>;

declare global {
  // eslint-disable-next-line no-var
  var prisma: DbClient | undefined;
}

export const db = global.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") {
  global.prisma = db;
}
