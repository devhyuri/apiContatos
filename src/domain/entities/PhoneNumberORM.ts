import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Index, Unique } from "typeorm";
import { ContactORM } from "./ContactORM";

@Entity({ name: "phones" })
@Unique("uniq_contact_number", ["contact", "number"]) // (contact_id, number) único
export class PhoneNumberORM {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index("idx_phone_number")
  @Column({ type: "varchar", length: 40 })
  number!: string;

  @Column({ type: "varchar", length: 40, nullable: true })
  label!: string | null;

  @Column({ type: "boolean", default: false })
  primary!: boolean;

  @ManyToOne(() => ContactORM, (c) => c.phones, { onDelete: "CASCADE" })
  contact!: ContactORM;
}
