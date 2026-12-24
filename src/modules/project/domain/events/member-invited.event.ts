import { DomainEvent } from '../../../../core/domain/domain-event';

export class MemberInvitedDomainEvent implements DomainEvent {
  readonly ocurredAt: Date = new Date();

  constructor(
    public readonly projectId: string,
    public readonly invitedUserId: string,
    public readonly invitedBy: string,
  ) {}
}
