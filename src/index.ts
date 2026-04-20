// TODO: Implement supabase-rls-builder
export type PolicyOperation = "select" | "insert" | "update" | "delete" | "all";

export interface PolicyDefinition {
  name: string;
  operation: PolicyOperation;
  using?: string;
  withCheck?: string;
}

export class RLSTable {
  constructor(private tableName: string, private policies: PolicyDefinition[] = []) {}
  
  enableRls(): this { return this; }
  
  policy(name: string, def: { operation: PolicyOperation; using?: string; withCheck?: string }): this {
    this.policies.push({ name, operation: def.operation, using: def.using, withCheck: def.withCheck });
    return this;
  }
  
  toSql(): string {
    let sql = `ALTER TABLE ${this.tableName} ENABLE ROW LEVEL SECURITY;\n`;
    for (const p of this.policies) {
      sql += `CREATE POLICY "${p.name}" ON ${this.tableName} FOR ${p.operation.toUpperCase()}`;
      if (p.using) sql += ` USING (${p.using})`;
      if (p.withCheck) sql += ` WITH CHECK (${p.withCheck})`;
      sql += `;\n`;
    }
    return sql;
  }
}

export function rls(tableName: string): RLSTable {
  return new RLSTable(tableName);
}
