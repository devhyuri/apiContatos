import {
  Column, CreateDateColumn, Entity, OneToMany,
  PrimaryGeneratedColumn, UpdateDateColumn, Index, DeleteDateColumn, Unique
} from "typeorm";
import { PhoneNumberORM } from "./PhoneNumberORM";

@Entity({ name: "contacts" })
@Unique("uniq_contact_email_active", ["email", "deletedAt"]) 
export class ContactORM {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 160 })
  name!: string;

  @Column({ type: "varchar", length: 255 })
  address!: string;

  @Column({ type: "varchar", length: 120 })
  city!: string; // NOVO

  @Index("idx_contacts_email")
  @Column({ type: "varchar", length: 160 })
  email!: string;

  @OneToMany(() => PhoneNumberORM, (p) => p.contact, { cascade: true, eager: true })
  phones!: PhoneNumberORM[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt!: Date | null; // soft delete
}
