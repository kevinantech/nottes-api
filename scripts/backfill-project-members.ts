import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/database';
import { Member } from '../src/core/project/domain/member/member.factory';
import { MemberRole } from '../src/core/project/domain/member/member-role.enum';
import { MemberModel } from '../src/core/project/infrastructure/member/member.model';
import { ProjectModel } from '../src/core/project/infrastructure/project/project.model';

const backfill = async () => {
  await connectDatabase();

  const projects = await ProjectModel.find({}).lean().exec();
  const members = await MemberModel.find({}).lean().exec();

  const membershipByProjectAndUser = new Map(
    members.map((member) => [
      `${member.projectId}:${member.userId}`,
      member,
    ]),
  );

  let createdOwners = 0;
  let updatedOwners = 0;
  let updatedCounters = 0;

  for (const project of projects) {
    const key = `${project.id}:${project.ownerId}`;
    const ownerMembership = membershipByProjectAndUser.get(key);

    if (!ownerMembership) {
      await MemberModel.create(
        Member.createOwner(project.id, project.ownerId),
      );
      createdOwners++;
    } else if (ownerMembership.role !== MemberRole.OWNER) {
      await MemberModel.updateOne(
        { _id: ownerMembership._id },
        { $set: { role: MemberRole.OWNER } },
      );
      updatedOwners++;
    }

    const memberCount = await MemberModel.countDocuments({
      projectId: project.id,
    });

    if (memberCount !== project.memberCount) {
      await ProjectModel.updateOne(
        { id: project.id },
        { $set: { memberCount } },
      );
      updatedCounters++;
    }
  }

  console.log(
    [
      'Backfill de miembros completado',
      `Owners creados: ${createdOwners}`,
      `Owners corregidos: ${updatedOwners}`,
      `Contadores actualizados: ${updatedCounters}`,
    ].join('\n'),
  );
};

backfill()
  .catch((error) => {
    console.error('Error en el backfill de miembros:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
