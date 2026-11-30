import {
    userConstraints,
    artConstraints,
    productConstraints,
    offerConstraints,
    propositionConstraints,
    propositionNoteConstraints,
    siteConstraints,
    contractConstraints,
    attributeConstraints,
    blankSlotConstraints,
    blankVariantConstraints,
    orderConstraints,
    supplierConstraints,
    supplierBlankVariantConstraints,
    supplierMemberConstraints,
} from '@constraints/safe';
import {
    Users_Table,
    Arts_Table,
    Products_Table,
    Offers_Table,
    Propositions_Table,
    PropositionNotes_Table,
    Sites_Table,
    Contracts_Table,
    Attributes_Table,
    BlankSlots_Table,
    BlankVariants_Table,
    Orders_Table,
    Suppliers_Table,
    SupplierBlankVariants_Table,
    SupplierMembers_Table,
} from '@tables/restricted';
import { fromTable } from './utils/fromTable';

export const User_Schemas = fromTable('User', Users_Table, userConstraints);

export const Art_Schemas = fromTable('Art', Arts_Table, artConstraints);

export const Product_Schemas = fromTable('Product', Products_Table, productConstraints);

export const Offer_Schemas = fromTable('Offer', Offers_Table, offerConstraints);

export const Proposition_Schemas = fromTable('Proposition', Propositions_Table, propositionConstraints);

export const PropositionNote_Schemas = fromTable('PropositionNote', PropositionNotes_Table, propositionNoteConstraints);

export const Site_Schemas = fromTable('Site', Sites_Table, siteConstraints);

export const Contract_Schemas = fromTable('Contract', Contracts_Table, contractConstraints);

export const Attribute_Schemas = fromTable('Attribute', Attributes_Table, attributeConstraints);

export const BlankSlot_Schemas = fromTable('BlankSlot', BlankSlots_Table, blankSlotConstraints);

export const BlankVariant_Schemas = fromTable('BlankVariant', BlankVariants_Table, blankVariantConstraints);

export const Order_Schemas = fromTable('Order', Orders_Table, orderConstraints);

export const Supplier_Schemas = fromTable('Supplier', Suppliers_Table, supplierConstraints);

export const SupplierBlankVariant_Schemas = fromTable(
    'SupplierBlankVariant',
    SupplierBlankVariants_Table,
    supplierBlankVariantConstraints,
);

export const SupplierMember_Schemas = fromTable('SupplierMember', SupplierMembers_Table, supplierMemberConstraints);
