
-- ============================================================
-- Easy Transit: Atomic Admin Audit Logging
-- Migration: 20261126000100
-- ============================================================

-- 1. Review an individual driver document and record the action
-- in the audit table within the same database transaction.

CREATE OR REPLACE FUNCTION public.admin_review_driver_document(
    p_driver_id UUID,
    p_document_id UUID,
    p_admin_id UUID,
    p_status TEXT,
    p_review_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
DECLARE
    v_document public.driver_documents%ROWTYPE;
    v_updated_document public.driver_documents%ROWTYPE;
    v_now TIMESTAMPTZ := NOW();
BEGIN
    IF p_status IS NULL OR p_status NOT IN ('approved', 'rejected') THEN
        RAISE EXCEPTION 'Status must be approved or rejected.';
    END IF;

    IF p_status = 'rejected'
       AND NULLIF(BTRIM(p_review_notes), '') IS NULL THEN
        RAISE EXCEPTION 'A rejection reason is required.';
    END IF;

    SELECT *
    INTO v_document
    FROM public.driver_documents
    WHERE id = p_document_id
      AND driver_id = p_driver_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Driver document not found.';
    END IF;

    IF v_document.verification_status <> 'pending' THEN
        RAISE EXCEPTION 'This document has already been reviewed.';
    END IF;

    UPDATE public.driver_documents
    SET
        verification_status = p_status,
        review_notes = CASE
            WHEN p_status = 'rejected' THEN BTRIM(p_review_notes)
            ELSE NULL
        END,
        reviewed_at = v_now,
        reviewed_by = p_admin_id,
        updated_at = v_now
    WHERE id = p_document_id
    RETURNING * INTO v_updated_document;

    -- A rejected document also rejects vehicle verification.
    IF p_status = 'rejected' THEN
        UPDATE public.driver_vehicles
        SET
            verification_status = 'rejected',
            verification_notes = BTRIM(p_review_notes),
            verified_at = v_now,
            verified_by = p_admin_id,
            updated_at = v_now
        WHERE driver_id = p_driver_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Driver vehicle information not found.';
        END IF;
    END IF;

    -- Record the action in the audit table.
    INSERT INTO public.admin_audit_logs (
        admin_id,
        driver_id,
        document_id,
        action,
        previous_status,
        new_status,
        reason,
        details
    )
    VALUES (
        p_admin_id,
        p_driver_id,
        p_document_id,
        CASE
            WHEN p_status = 'approved' THEN 'document_approved'
            ELSE 'document_rejected'
        END,
        v_document.verification_status,
        p_status,
        CASE
            WHEN p_status = 'rejected' THEN BTRIM(p_review_notes)
            ELSE NULL
        END,
        jsonb_build_object(
            'document_type', v_document.document_type
        )
    );

    RETURN jsonb_build_object(
        'document', to_jsonb(v_updated_document)
    );
END;
$function$;


-- 2. Make the final driver verification decision and record it.

CREATE OR REPLACE FUNCTION public.admin_review_driver_verification(
    p_driver_id UUID,
    p_admin_id UUID,
    p_status TEXT,
    p_review_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
DECLARE
    v_vehicle public.driver_vehicles%ROWTYPE;
    v_updated_vehicle public.driver_vehicles%ROWTYPE;
    v_document_status TEXT;
    v_required_type TEXT;
    v_now TIMESTAMPTZ := NOW();
BEGIN
    IF p_status IS NULL OR p_status NOT IN ('approved', 'rejected') THEN
        RAISE EXCEPTION 'Status must be approved or rejected.';
    END IF;

    IF p_status = 'rejected'
       AND NULLIF(BTRIM(p_review_notes), '') IS NULL THEN
        RAISE EXCEPTION 'A rejection reason is required.';
    END IF;

    SELECT *
    INTO v_vehicle
    FROM public.driver_vehicles
    WHERE driver_id = p_driver_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Driver vehicle information not found.';
    END IF;

    -- All three latest documents must be approved before
    -- the driver can receive final approval.
    IF p_status = 'approved' THEN

        FOREACH v_required_type IN ARRAY ARRAY[
            'drivers_license',
            'identity_document',
            'vehicle_document'
        ]
        LOOP
            v_document_status := NULL;

            SELECT verification_status
            INTO v_document_status
            FROM public.driver_documents
            WHERE driver_id = p_driver_id
              AND document_type = v_required_type
            ORDER BY submitted_at DESC, created_at DESC
            LIMIT 1;

            IF v_document_status IS DISTINCT FROM 'approved' THEN
                RAISE EXCEPTION
                    'All three latest verification documents must be approved. Outstanding: %',
                    v_required_type;
            END IF;
        END LOOP;

    END IF;

    UPDATE public.driver_vehicles
    SET
        verification_status = p_status,
        verification_notes = CASE
            WHEN p_status = 'rejected' THEN BTRIM(p_review_notes)
            ELSE NULL
        END,
        verified_at = v_now,
        verified_by = p_admin_id,
        updated_at = v_now
    WHERE driver_id = p_driver_id
    RETURNING * INTO v_updated_vehicle;

    -- Record the final driver verification decision.
    INSERT INTO public.admin_audit_logs (
        admin_id,
        driver_id,
        action,
        previous_status,
        new_status,
        reason,
        details
    )
    VALUES (
        p_admin_id,
        p_driver_id,
        CASE
            WHEN p_status = 'approved' THEN 'driver_approved'
            ELSE 'driver_rejected'
        END,
        v_vehicle.verification_status,
        p_status,
        CASE
            WHEN p_status = 'rejected' THEN BTRIM(p_review_notes)
            ELSE NULL
        END,
        jsonb_build_object(
            'vehicle_id', v_vehicle.id
        )
    );

    RETURN jsonb_build_object(
        'vehicle', to_jsonb(v_updated_vehicle)
    );
END;
$function$;


-- 3. Restrict execution to the Supabase service role.
-- The backend invokes these functions using getSupabaseAdmin().

REVOKE ALL ON FUNCTION public.admin_review_driver_document(
    UUID, UUID, UUID, TEXT, TEXT
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.admin_review_driver_document(
    UUID, UUID, UUID, TEXT, TEXT
) TO service_role;


REVOKE ALL ON FUNCTION public.admin_review_driver_verification(
    UUID, UUID, TEXT, TEXT
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.admin_review_driver_verification(
    UUID, UUID, TEXT, TEXT
) TO service_role;
